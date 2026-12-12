import { HttpMicroserviceRepository } from '../infrastructure/HttpMicroserviceRepository';

function mockFetch(status: number, body: unknown = []) {
  const fn = jest.fn(async () => ({
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  }));
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

describe('HttpMicroserviceRepository con JWT', () => {
  test('manda el token en el header Authorization', async () => {
    const fetchMock = mockFetch(200, []);
    const repository = new HttpMicroserviceRepository('mi-token');

    await repository.getAll();

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).toMatchObject({ Authorization: 'Bearer mi-token' });
  });

  test('si el backend responde 401 avisa para cerrar la sesión', async () => {
    mockFetch(401, { error: 'Token inválido o expirado' });
    const onUnauthorized = jest.fn();
    const repository = new HttpMicroserviceRepository('vencido', onUnauthorized);

    await expect(repository.getAll()).rejects.toThrow('Tu sesión expiró');
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
