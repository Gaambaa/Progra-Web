#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

/* ---------- Parametros de la red simulada (ajustables) ---------- */
static double PHYS_BW_MBPS = 100.0;   /* ancho de banda real del cuello de botella */
static double BASE_RTT_MS  = 20.0;    /* RTT minimo (sin cola) */
static int    TOTAL_ROUNDS = 60;      /* cuantos "rounds" (RTTs) simulamos */

/* ---------- Filtro min-max (ventana deslizante O(1) amortizado) ---------- */
typedef struct { uint32_t t; double v; } sample_t;
typedef struct { sample_t s[3]; } minmax_t;
typedef int (*better_fn)(double a, double b);

static int is_greater(double a, double b) { return a >= b; }
static int is_less(double a, double b)    { return a <= b; }

static void filter_reset(minmax_t *f, uint32_t t, double v) {
    sample_t val = { t, v };
    f->s[0] = f->s[1] = f->s[2] = val;
}

static double filter_update(minmax_t *f, uint32_t win, uint32_t t, double v, better_fn better) {
    sample_t val = { t, v };
    if (better(val.v, f->s[0].v) || (val.t - f->s[2].t > win)) {
        filter_reset(f, t, v);
        return f->s[0].v;
    }
    if (better(val.v, f->s[1].v)) {
        f->s[1] = f->s[2] = val;
    } else if (better(val.v, f->s[2].v)) {
        f->s[2] = val;
    }
    uint32_t dt = val.t - f->s[0].t;
    if (dt > win) {
        f->s[0] = f->s[1]; f->s[1] = f->s[2]; f->s[2] = val;
    } else if (f->s[1].t == f->s[0].t && dt > win / 4) {
        f->s[1] = f->s[2] = val;
    } else if (f->s[2].t == f->s[1].t && dt > win / 2) {
        f->s[2] = val;
    }
    return f->s[0].v;
}

/* ---------- Fases de BBR ---------- */
typedef enum { STARTUP, DRAIN, PROBE_BW, PROBE_RTT } bbr_phase_t;

static const char *phase_name(bbr_phase_t p) {
    switch (p) {
        case STARTUP:   return "STARTUP";
        case DRAIN:     return "DRAIN";
        case PROBE_BW:  return "PROBE_BW";
        case PROBE_RTT: return "PROBE_RTT";
    }
    return "?";
}

/* ciclo de ganancias de pacing para PROBE_BW (8 fases, como el BBR real) */
static const double PROBE_BW_CYCLE[8] = {1.25, 0.75, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0};

int main(int argc, char **argv) {
    if (argc >= 2) PHYS_BW_MBPS = atof(argv[1]);
    if (argc >= 3) BASE_RTT_MS  = atof(argv[2]);
    if (argc >= 4) TOTAL_ROUNDS = atoi(argv[3]);

    /* MEJORA 1: validamos que los parametros tengan sentido. Si el usuario
       pone un numero negativo o cero en el ancho de banda, el RTT o la
       cantidad de rounds, el programa avisa el error y se detiene, en vez
       de seguir corriendo con valores que no tienen sentido fisico. */
    if (PHYS_BW_MBPS <= 0) {
        fprintf(stderr, "Error: el ancho de banda debe ser mayor a 0 (recibido: %.2f)\n", PHYS_BW_MBPS);
        return 1;
    }
    if (BASE_RTT_MS <= 0) {
        fprintf(stderr, "Error: el RTT base debe ser mayor a 0 (recibido: %.2f)\n", BASE_RTT_MS);
        return 1;
    }
    if (TOTAL_ROUNDS <= 0) {
        fprintf(stderr, "Error: la cantidad de rounds debe ser mayor a 0 (recibido: %d)\n", TOTAL_ROUNDS);
        return 1;
    }

    double phys_bw_Bps = PHYS_BW_MBPS * 1e6 / 8.0; /* bytes/seg */

    minmax_t btlbw_f, rtprop_f;
    filter_reset(&btlbw_f, 0, 0.0);
    filter_reset(&rtprop_f, 0, BASE_RTT_MS);

    bbr_phase_t phase = STARTUP;
    double btlbw = phys_bw_Bps * 0.1;   /* estimacion inicial baja (arranca "a ciegas") */
    double rtprop = BASE_RTT_MS;
    double cwnd = 4 * 1500;             /* 4 paquetes ~1500 bytes c/u, arranque clasico TCP */
    double queue_bytes = 0.0;
    int startup_flat_rounds = 0;
    double last_btlbw_for_startup = 0.0;
    int probe_bw_cycle_idx = 0;
    int rounds_since_rtprop_update = 0;
    int probe_rtt_rounds_left = 0;

    /* MEJORA 2: contadores y acumuladores para el resumen final */
    int rounds_in_phase[4] = {0, 0, 0, 0};
    double sum_btlbw = 0.0;
    double max_delay = 0.0;
    int max_delay_round = 0;

    printf("%-4s %-10s %10s %10s %10s %10s %10s %10s\n",
           "Rnd", "Fase", "BtlBw(Mbps)", "RTprop(ms)", "BDP(KB)",
           "cwnd(KB)", "pacing(Mbps)", "delay(ms)");

    for (int round = 1; round <= TOTAL_ROUNDS; round++) {

        double pacing_gain, cwnd_gain;
        switch (phase) {
            case STARTUP:   pacing_gain = 2.77; cwnd_gain = 2.0; break;
            case DRAIN:     pacing_gain = 1.0/2.77; cwnd_gain = 2.0; break;
            case PROBE_BW:  pacing_gain = PROBE_BW_CYCLE[probe_bw_cycle_idx]; cwnd_gain = 2.0; break;
            case PROBE_RTT: pacing_gain = 1.0; cwnd_gain = 1.0; break;
        }

        double pacing_rate = pacing_gain * btlbw;
        double bdp = btlbw * (rtprop / 1000.0);
        double target_cwnd = cwnd_gain * bdp;
        if (phase == PROBE_RTT) target_cwnd = 4 * 1500;
        cwnd = target_cwnd > 0 ? target_cwnd : 4 * 1500;

        double send_rate = pacing_rate;
        if (send_rate > phys_bw_Bps) {
            queue_bytes += (send_rate - phys_bw_Bps) * (rtprop / 1000.0);
        } else {
            queue_bytes -= (phys_bw_Bps - send_rate) * (rtprop / 1000.0);
            if (queue_bytes < 0) queue_bytes = 0;
        }
        double delivery_rate = send_rate < phys_bw_Bps ? send_rate : phys_bw_Bps;
        double queue_delay_ms = (phys_bw_Bps > 0) ? (queue_bytes / phys_bw_Bps) * 1000.0 : 0.0;
        double rtt_sample = BASE_RTT_MS + queue_delay_ms;

        /* FIX: en DRAIN mandamos menos datos a propósito para vaciar la cola.
           Antes esa velocidad "achicada" se guardaba como si fuera lo máximo
           que aguanta la red, y bajaba cada vez más hasta casi cero. Ahora
           no actualizamos ese valor mientras estamos en DRAIN o PROBE_RTT. */
        if (phase != DRAIN && phase != PROBE_RTT) {
            btlbw = filter_update(&btlbw_f, 10, round, delivery_rate, is_greater);
        }
        rtprop = filter_update(&rtprop_f, 10000, round, rtt_sample, is_less);

        /* MEJORA 2: acumulamos datos para el resumen final */
        rounds_in_phase[phase]++;
        sum_btlbw += btlbw;
        if (queue_delay_ms > max_delay) {
            max_delay = queue_delay_ms;
            max_delay_round = round;
        }

        printf("%-4d %-10s %10.2f %10.2f %10.2f %10.2f %10.2f %10.2f\n",
               round, phase_name(phase),
               btlbw * 8 / 1e6, rtprop, bdp / 1024.0,
               cwnd / 1024.0, pacing_rate * 8 / 1e6, queue_delay_ms);

        switch (phase) {
            case STARTUP:
                if (btlbw < last_btlbw_for_startup * 1.25) startup_flat_rounds++;
                else startup_flat_rounds = 0;
                last_btlbw_for_startup = btlbw;
                if (startup_flat_rounds >= 3) { phase = DRAIN; }
                break;
            case DRAIN:
                /* FIX: la condicion original nunca se cumplia porque cwnd
                   siempre se recalcula como el doble de bdp en esta fase,
                   entonces se quedaba atascado en DRAIN para siempre. Ahora
                   nos fijamos si la cola ya se vacio (delay casi cero). */
                if (queue_delay_ms <= 1.0) { phase = PROBE_BW; probe_bw_cycle_idx = 0; }
                break;
            case PROBE_BW:
                probe_bw_cycle_idx = (probe_bw_cycle_idx + 1) % 8;
                rounds_since_rtprop_update++;
                if (rounds_since_rtprop_update >= 10) {
                    phase = PROBE_RTT;
                    probe_rtt_rounds_left = 2;
                }
                break;
            case PROBE_RTT:
                probe_rtt_rounds_left--;
                if (probe_rtt_rounds_left <= 0) {
                    phase = PROBE_BW;
                    rounds_since_rtprop_update = 0;
                }
                break;
        }
    }

    /* MEJORA 2: resumen estadistico al final de la simulacion */
    printf("\n--- Resumen de la simulacion ---\n");
    printf("Rounds totales:        %d\n", TOTAL_ROUNDS);
    printf("Rounds en STARTUP:     %d\n", rounds_in_phase[STARTUP]);
    printf("Rounds en DRAIN:       %d\n", rounds_in_phase[DRAIN]);
    printf("Rounds en PROBE_BW:    %d\n", rounds_in_phase[PROBE_BW]);
    printf("Rounds en PROBE_RTT:   %d\n", rounds_in_phase[PROBE_RTT]);
    printf("BtlBw promedio:        %.2f Mbps\n", (sum_btlbw / TOTAL_ROUNDS) * 8 / 1e6);
    printf("Delay maximo:          %.2f ms (en el round %d)\n", max_delay, max_delay_round);

    return 0;
}