# Fundamentos de Python para programadores Java

Guía pensada para quien ya domina Java. Cada tema compara **Java vs Python** para que aprendas por diferencias, no desde cero.

> Versión usada: **Python 3.11+**. Ejecuta los ejemplos con `python3 archivo.py` o en el intérprete interactivo (`python3` en la terminal).

---

## Índice

1. [Filosofía y diferencias clave](#1-filosofía-y-diferencias-clave)
2. [Primer programa y ejecución](#2-primer-programa-y-ejecución)
3. [Sintaxis: indentación, comentarios](#3-sintaxis-indentación-comentarios)
4. [Variables y tipos](#4-variables-y-tipos)
5. [Operadores](#5-operadores)
6. [Strings](#6-strings)
7. [Entrada y salida](#7-entrada-y-salida)
8. [Condicionales](#8-condicionales)
9. [Bucles](#9-bucles)
10. [Colecciones: list, tuple, dict, set](#10-colecciones-list-tuple-dict-set)
11. [Comprehensions](#11-comprehensions)
12. [Funciones](#12-funciones)
13. [Programación orientada a objetos](#13-programación-orientada-a-objetos)
14. [Excepciones](#14-excepciones)
15. [Módulos, paquetes y `main`](#15-módulos-paquetes-y-main)
16. [Archivos](#16-archivos)
17. [Type hints](#17-type-hints)
18. [Herramientas: pip y entornos virtuales](#18-herramientas-pip-y-entornos-virtuales)
19. [Errores típicos de un programador Java](#19-errores-típicos-de-un-programador-java)
20. [Ejercicios](#20-ejercicios)
21. [Chuleta Java → Python](#21-chuleta-java--python)

---

## 1. Filosofía y diferencias clave

| Aspecto | Java | Python |
|---|---|---|
| Tipado | Estático (se declara el tipo) | Dinámico (el tipo lo tiene el valor, no la variable) |
| Ejecución | Compilado a bytecode (`javac`) → JVM | Interpretado (en realidad compila a bytecode al vuelo, sin paso manual) |
| Bloques | Llaves `{ }` | **Indentación** (4 espacios) |
| Fin de sentencia | `;` obligatorio | Salto de línea (sin `;`) |
| Todo en clases | Sí, obligatorio | No. Puedes escribir funciones y código suelto |
| `main` | `public static void main(String[] args)` | Opcional; el archivo se ejecuta de arriba a abajo |
| Nulo | `null` | `None` |
| Booleanos | `true` / `false` | `True` / `False` (mayúscula) |
| Enteros | `int`, `long` con límite | `int` con precisión **ilimitada** |

Filosofía de Python (escribe `import this` en el intérprete): *"Simple es mejor que complejo. La legibilidad cuenta."*

---

## 2. Primer programa y ejecución

**Java:**
```java
public class Hola {
    public static void main(String[] args) {
        System.out.println("Hola mundo");
    }
}
```

**Python** (`hola.py`):
```python
print("Hola mundo")
```

Ejecutar:
```bash
python3 hola.py
```

Modo interactivo (REPL), ideal para probar cosas rápido:
```bash
$ python3
>>> 2 + 3
5
>>> exit()
```

---

## 3. Sintaxis: indentación, comentarios

La indentación **no es estética, es sintaxis**. Lo que en Java va entre `{ }`, en Python va después de `:` e indentado.

```java
// Java
if (x > 0) {
    System.out.println("positivo");
}
```

```python
# Python
if x > 0:
    print("positivo")
```

Reglas:
- Usa **4 espacios** (no mezcles tabs y espacios → `IndentationError`).
- Todo bloque empieza con `:` (`if`, `for`, `while`, `def`, `class`, `try`...).
- Un bloque vacío necesita `pass` (equivale a `{}` vacío):

```python
def por_implementar():
    pass
```

Comentarios:
```python
# comentario de una línea

"""
String de varias líneas.
Se usa como comentario largo o como documentación (docstring).
"""
```

---

## 4. Variables y tipos

No se declara el tipo. La variable es una **etiqueta** que apunta a un objeto.

```java
int edad = 20;
double nota = 85.5;
String nombre = "Ana";
boolean aprobado = true;
```

```python
edad = 20
nota = 85.5
nombre = "Ana"
aprobado = True
```

Una variable puede cambiar de tipo (posible, pero no recomendable):
```python
x = 10
x = "ahora soy texto"   # válido en Python
```

### Tipos básicos

| Python | Equivalente Java | Ejemplo |
|---|---|---|
| `int` | `int`/`long`/`BigInteger` | `42`, `10**100` |
| `float` | `double` | `3.14` |
| `bool` | `boolean` | `True`, `False` |
| `str` | `String` | `"hola"`, `'hola'` |
| `None` | `null` | `None` |

```python
print(type(42))       # <class 'int'>
print(type(3.14))     # <class 'float'>
print(type("hola"))   # <class 'str'>
```

### Conversión de tipos (casting)

```python
int("42")       # 42        (Java: Integer.parseInt("42"))
float("3.5")    # 3.5       (Java: Double.parseDouble)
str(42)         # "42"      (Java: String.valueOf(42))
int(3.9)        # 3         (trunca)
bool(0)         # False
```

### Asignación múltiple

```python
a, b, c = 1, 2, 3
a, b = b, a          # intercambio sin variable temporal
x = y = 0
```

### Constantes

No existe `final`. Por convención se escriben en MAYÚSCULAS y nadie las modifica:
```python
PI = 3.1416
MAX_ALUMNOS = 40
```

### Naming

| Java | Python (PEP 8) |
|---|---|
| `miVariable` (camelCase) | `mi_variable` (snake_case) |
| `calcularPromedio()` | `calcular_promedio()` |
| `MiClase` | `MiClase` (igual) |
| `MAX_VALOR` | `MAX_VALOR` (igual) |

---

## 5. Operadores

### Aritméticos

| Operación | Java | Python |
|---|---|---|
| Suma, resta, mult. | `+ - *` | `+ - *` |
| División | `7 / 2` → `3` (entre ints) | `7 / 2` → `3.5` (**siempre float**) |
| División entera | `7 / 2` | `7 // 2` → `3` |
| Módulo | `%` | `%` |
| Potencia | `Math.pow(2, 10)` | `2 ** 10` |
| Incremento | `i++` | `i += 1` (**no existe `++`**) |

> Cuidado: `-7 // 2` es `-4` en Python (redondea hacia abajo), en Java `-7 / 2` es `-3`.

### Comparación

```python
==  !=  <  >  <=  >=
```

Python permite encadenar:
```python
if 0 <= nota <= 100:     # Java: nota >= 0 && nota <= 100
    print("válida")
```

### Lógicos — con palabras

| Java | Python |
|---|---|
| `&&` | `and` |
| `\|\|` | `or` |
| `!` | `not` |

```python
if edad >= 18 and not suspendido:
    print("puede votar")
```

### `==` vs `is`

- `==` compara **valor** (como `.equals()` en Java).
- `is` compara **identidad** (como `==` entre objetos en Java).

```python
a = [1, 2]
b = [1, 2]
a == b    # True  (mismo contenido)
a is b    # False (objetos distintos)

x is None   # forma correcta de comparar con None
```

> En Python `"hola" == "hola"` compara contenido. No necesitas `.equals()`.

### Operador ternario

```java
String estado = nota >= 51 ? "aprobado" : "reprobado";
```
```python
estado = "aprobado" if nota >= 51 else "reprobado"
```

### Valores "falsy"

En un `if`, estos valores cuentan como `False`: `False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`, `()`, `set()`.

```python
lista = []
if not lista:
    print("lista vacía")    # Java: if (lista.isEmpty())
```

---

## 6. Strings

Comillas simples o dobles, da igual. Los strings son **inmutables** (como en Java).

```python
s = "Python"
len(s)            # 6        (Java: s.length())
s[0]              # 'P'      (Java: s.charAt(0))
s[-1]             # 'n'      índice negativo = desde el final
s.upper()         # 'PYTHON'
s.lower()         # 'python'
s.replace("P", "J")   # 'Jython'
"th" in s         # True     (Java: s.contains("th"))
s.startswith("Py")    # True
"  hola  ".strip()    # 'hola'   (Java: trim())
"a,b,c".split(",")    # ['a', 'b', 'c']
"-".join(["a", "b"])  # 'a-b'    (Java: String.join("-", ...))
s * 3                 # 'PythonPythonPython'
```

No existe tipo `char`: un carácter es un `str` de longitud 1.

### Slicing (rebanadas) — muy usado

Sintaxis: `s[inicio:fin:paso]` (fin **no incluido**, como `substring`).

```python
s = "Programacion"
s[0:4]     # 'Prog'     (Java: s.substring(0, 4))
s[4:]      # 'ramacion' (desde 4 hasta el final)
s[:4]      # 'Prog'
s[-3:]     # 'ion'      (últimos 3)
s[::2]     # 'Pormco'   (de 2 en 2)
s[::-1]    # 'noicamargorP' (invertido)
```

### f-strings (formateo) — lo que más usarás

```java
System.out.println("Hola " + nombre + ", tienes " + edad + " años");
System.out.printf("Promedio: %.2f%n", promedio);
```
```python
print(f"Hola {nombre}, tienes {edad} años")
print(f"Promedio: {promedio:.2f}")
print(f"{2 + 3 = }")        # '2 + 3 = 5' (útil para depurar)
```

> En Python no puedes hacer `"edad: " + 20` → `TypeError`. Usa `f"edad: {20}"` o `"edad: " + str(20)`.

### Strings multilínea

```python
texto = """Línea 1
Línea 2
Línea 3"""
```

---

## 7. Entrada y salida

### Salida

```python
print("Hola")
print("a", "b", "c")            # a b c   (separa con espacio)
print("a", "b", sep="-")        # a-b
print("sin salto", end="")      # como System.out.print
```

### Entrada

```java
Scanner sc = new Scanner(System.in);
int n = sc.nextInt();
String linea = sc.nextLine();
```
```python
linea = input("Escribe tu nombre: ")   # SIEMPRE devuelve str
n = int(input("Número: "))             # hay que convertir
```

Leer varios números en una línea (típico en competencias / ejercicios):
```python
# entrada: 3 5 8
a, b, c = map(int, input().split())

# entrada: lista de números
numeros = list(map(int, input().split()))
```

---

## 8. Condicionales

```java
if (nota >= 90) {
    System.out.println("Excelente");
} else if (nota >= 51) {
    System.out.println("Aprobado");
} else {
    System.out.println("Reprobado");
}
```
```python
if nota >= 90:
    print("Excelente")
elif nota >= 51:          # elif, no "else if"
    print("Aprobado")
else:
    print("Reprobado")
```

Sin paréntesis alrededor de la condición (se permiten, pero no se usan).

### `match` (equivalente a `switch`, Python 3.10+)

```java
switch (dia) {
    case 1: nombre = "Lunes"; break;
    case 2: nombre = "Martes"; break;
    default: nombre = "Otro";
}
```
```python
match dia:
    case 1:
        nombre = "Lunes"
    case 2:
        nombre = "Martes"
    case 6 | 7:
        nombre = "Fin de semana"
    case _:              # default
        nombre = "Otro"
```

No hay `break`: no existe "fall-through".

---

## 9. Bucles

### `for` — recorre elementos (como el for-each de Java)

```java
for (int i = 0; i < 5; i++) { ... }
for (String s : lista) { ... }
```
```python
for i in range(5):        # 0, 1, 2, 3, 4
    print(i)

for s in lista:
    print(s)
```

`range(inicio, fin, paso)` — el fin **no se incluye**:
```python
range(5)          # 0..4
range(2, 6)       # 2, 3, 4, 5
range(10, 0, -2)  # 10, 8, 6, 4, 2
```

Índice y valor a la vez con `enumerate`:
```python
nombres = ["Ana", "Luis", "Eva"]
for i, nombre in enumerate(nombres):
    print(i, nombre)
```

Recorrer dos listas en paralelo con `zip`:
```python
nombres = ["Ana", "Luis"]
notas = [80, 65]
for nombre, nota in zip(nombres, notas):
    print(f"{nombre}: {nota}")
```

### `while`

```python
i = 0
while i < 5:
    print(i)
    i += 1
```

No existe `do-while`. Se simula así:
```python
while True:
    n = int(input("Número positivo: "))
    if n > 0:
        break
```

`break` y `continue` funcionan igual que en Java.

### `else` en bucles (no existe en Java)

Se ejecuta si el bucle terminó **sin** `break`:
```python
for n in numeros:
    if n < 0:
        print("hay negativo")
        break
else:
    print("todos son no negativos")
```

---

## 10. Colecciones: list, tuple, dict, set

| Python | Equivalente Java | Mutable | Ordenado | Duplicados |
|---|---|---|---|---|
| `list` `[1, 2]` | `ArrayList` | Sí | Sí | Sí |
| `tuple` `(1, 2)` | (record / array inmutable) | No | Sí | Sí |
| `dict` `{"a": 1}` | `HashMap` (mantiene orden de inserción) | Sí | Sí | Claves únicas |
| `set` `{1, 2}` | `HashSet` | Sí | No | No |

Las colecciones pueden mezclar tipos: `[1, "dos", 3.0, True]`.

### list (lista)

```java
List<Integer> nums = new ArrayList<>();
nums.add(5);
nums.get(0);
nums.size();
```
```python
nums = []                 # o list()
nums = [5, 3, 8]
nums.append(1)            # añadir al final     (add)
nums.insert(0, 10)        # insertar en índice  (add(i, x))
nums[0]                   # acceso              (get)
nums[0] = 99              # modificar           (set)
len(nums)                 # tamaño              (size)
nums.pop()                # quita y devuelve el último
nums.pop(0)               # quita el de índice 0
nums.remove(8)            # quita la primera ocurrencia del valor 8
8 in nums                 # contiene            (contains)
nums.index(3)             # posición del valor  (indexOf)
nums.sort()               # ordena la misma lista
sorted(nums)              # devuelve una NUEVA lista ordenada
nums.reverse()
nums + [4, 5]             # concatenar
[0] * 5                   # [0, 0, 0, 0, 0]
nums[1:3]                 # slicing, igual que en strings
```

Funciones útiles:
```python
sum(nums)    max(nums)    min(nums)
sorted(nums, reverse=True)
sorted(nombres, key=len)        # ordenar por longitud
```

Matrices (listas de listas):
```python
matriz = [[1, 2, 3],
          [4, 5, 6]]
matriz[1][2]      # 6

# Crear matriz 3x4 de ceros — forma CORRECTA
m = [[0] * 4 for _ in range(3)]
# INCORRECTO: [[0]*4]*3  → las 3 filas son el MISMO objeto
```

### tuple (tupla)

Como una lista pero inmutable. Se usa para agrupar datos fijos y devolver varios valores.

```python
punto = (3, 4)
x, y = punto          # desempaquetado
punto[0]              # 3
# punto[0] = 5        # TypeError: inmutable
```

### dict (diccionario)

```java
Map<String, Integer> notas = new HashMap<>();
notas.put("Ana", 90);
notas.get("Ana");
notas.containsKey("Ana");
```
```python
notas = {"Ana": 90, "Luis": 75}
notas["Eva"] = 88             # put
notas["Ana"]                  # get → KeyError si no existe
notas.get("Pepe")             # None si no existe
notas.get("Pepe", 0)          # getOrDefault
"Ana" in notas                # containsKey
del notas["Luis"]             # remove
len(notas)

for clave in notas:                     # recorre claves
    print(clave)

for clave, valor in notas.items():      # entrySet
    print(clave, valor)

notas.keys()     notas.values()
```

Contar ocurrencias (patrón muy común):
```python
palabras = ["a", "b", "a", "c", "a"]
conteo = {}
for p in palabras:
    conteo[p] = conteo.get(p, 0) + 1
# {'a': 3, 'b': 1, 'c': 1}

# O con la librería estándar:
from collections import Counter
Counter(palabras)   # Counter({'a': 3, 'b': 1, 'c': 1})
```

### set (conjunto)

```python
s = {1, 2, 3}
vacio = set()         # OJO: {} es un dict vacío, no un set
s.add(4)
s.remove(1)
2 in s

a = {1, 2, 3}
b = {2, 3, 4}
a | b     # unión         {1, 2, 3, 4}
a & b     # intersección  {2, 3}
a - b     # diferencia    {1}

list(set([1, 1, 2, 2]))   # quitar duplicados → [1, 2]
```

---

## 11. Comprehensions

Forma compacta de construir colecciones. Reemplaza muchos bucles y los `stream().map().filter()` de Java.

```java
List<Integer> cuadrados = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * n)
    .collect(Collectors.toList());
```
```python
cuadrados = [n * n for n in nums if n % 2 == 0]
```

Estructura: `[expresión for elemento in iterable if condición]`

```python
[x * 2 for x in range(5)]               # [0, 2, 4, 6, 8]
[c.upper() for c in "abc"]              # ['A', 'B', 'C']
{x: x ** 2 for x in range(4)}           # dict: {0: 0, 1: 1, 2: 4, 3: 9}
{len(p) for p in ["ab", "cd", "efg"]}   # set: {2, 3}
```

---

## 12. Funciones

```java
public static int sumar(int a, int b) {
    return a + b;
}
```
```python
def sumar(a, b):
    return a + b
```

Sin tipo de retorno ni modificadores. Si no hay `return`, devuelve `None`.

### Parámetros por defecto (reemplaza la sobrecarga)

Python **no tiene sobrecarga de métodos**. Se usan valores por defecto:
```python
def saludar(nombre, saludo="Hola"):
    return f"{saludo}, {nombre}"

saludar("Ana")               # 'Hola, Ana'
saludar("Ana", "Buenos días")
```

### Argumentos por nombre

```python
def crear_usuario(nombre, edad, activo=True):
    ...

crear_usuario(edad=20, nombre="Luis")   # el orden no importa
```

### Devolver varios valores

```python
def min_max(lista):
    return min(lista), max(lista)     # devuelve una tupla

menor, mayor = min_max([4, 1, 9])
```

### Número variable de argumentos

```python
def sumar_todo(*numeros):        # como int... numeros en Java
    return sum(numeros)

sumar_todo(1, 2, 3, 4)   # 10

def info(**datos):               # argumentos por nombre → dict
    print(datos)

info(nombre="Ana", edad=20)      # {'nombre': 'Ana', 'edad': 20}
```

### Lambdas

```java
Comparator<String> c = (a, b) -> a.length() - b.length();
```
```python
cuadrado = lambda x: x * x
cuadrado(4)   # 16

alumnos = [("Ana", 90), ("Luis", 75), ("Eva", 88)]
alumnos.sort(key=lambda a: a[1])         # ordenar por nota
```

### Las funciones son objetos

Se pueden pasar como argumento, guardar en variables, etc.:
```python
def aplicar(f, valor):
    return f(valor)

aplicar(len, "hola")       # 4
aplicar(str.upper, "hola") # 'HOLA'
```

### ⚠️ Trampa: valor por defecto mutable

```python
# MAL: la lista se crea UNA vez y se comparte entre llamadas
def agregar(x, lista=[]):
    lista.append(x)
    return lista

# BIEN
def agregar(x, lista=None):
    if lista is None:
        lista = []
    lista.append(x)
    return lista
```

### Alcance (scope)

```python
contador = 0

def incrementar():
    global contador     # necesario para MODIFICAR una variable global
    contador += 1
```

---

## 13. Programación orientada a objetos

### Clase básica

```java
public class Estudiante {
    private String nombre;
    private int edad;

    public Estudiante(String nombre, int edad) {
        this.nombre = nombre;
        this.edad = edad;
    }

    public String saludar() {
        return "Hola, soy " + nombre;
    }
}

Estudiante e = new Estudiante("Ana", 20);
```
```python
class Estudiante:
    def __init__(self, nombre, edad):     # constructor
        self.nombre = nombre              # atributos se crean aquí
        self.edad = edad

    def saludar(self):
        return f"Hola, soy {self.nombre}"


e = Estudiante("Ana", 20)     # sin "new"
print(e.saludar())
print(e.nombre)
```

Claves:
- `__init__` es el constructor.
- `self` = `this`, pero **debe ser el primer parámetro explícito** de cada método.
- Siempre se accede a atributos con `self.atributo` (no es implícito como en Java).
- No se declaran los atributos fuera del constructor.

### Encapsulamiento (no hay `private` real)

Convenciones:
- `nombre` → público.
- `_nombre` → "protegido/privado por convención" (no lo toques desde fuera).
- `__nombre` → name mangling (se renombra internamente; más difícil de acceder).

Getters/setters al estilo Python con `@property`:
```python
class Cuenta:
    def __init__(self, saldo):
        self._saldo = saldo

    @property
    def saldo(self):              # getter
        return self._saldo

    @saldo.setter
    def saldo(self, valor):       # setter con validación
        if valor < 0:
            raise ValueError("Saldo negativo")
        self._saldo = valor


c = Cuenta(100)
print(c.saldo)      # se usa como atributo, no c.getSaldo()
c.saldo = 50        # llama al setter
```

### Atributos y métodos de clase (`static`)

```python
class Estudiante:
    universidad = "UMSS"          # atributo de clase (static)
    total = 0

    def __init__(self, nombre):
        self.nombre = nombre
        Estudiante.total += 1

    @staticmethod
    def es_nota_valida(nota):     # static, sin self
        return 0 <= nota <= 100

    @classmethod
    def desde_texto(cls, texto):  # "constructor alternativo"
        return cls(texto.strip())


Estudiante.es_nota_valida(85)
e = Estudiante.desde_texto("  Luis ")
```

### Herencia

```java
public class Animal {
    protected String nombre;
    public Animal(String nombre) { this.nombre = nombre; }
    public String sonido() { return "..."; }
}

public class Perro extends Animal {
    public Perro(String nombre) { super(nombre); }
    @Override
    public String sonido() { return "Guau"; }
}
```
```python
class Animal:
    def __init__(self, nombre):
        self.nombre = nombre

    def sonido(self):
        return "..."


class Perro(Animal):                  # extends
    def __init__(self, nombre, raza):
        super().__init__(nombre)      # super(nombre)
        self.raza = raza

    def sonido(self):                 # override (sin anotación)
        return "Guau"


p = Perro("Firulais", "Mestizo")
isinstance(p, Animal)    # True  (instanceof)
```

Python permite **herencia múltiple**: `class C(A, B):`.

### Clases abstractas e interfaces

No hay `interface`. Se usan clases abstractas:
```python
from abc import ABC, abstractmethod

class Figura(ABC):
    @abstractmethod
    def area(self):
        pass


class Circulo(Figura):
    def __init__(self, r):
        self.r = r

    def area(self):
        return 3.1416 * self.r ** 2


# Figura()  → TypeError: no se puede instanciar
```

### Duck typing

Python no verifica tipos: si un objeto tiene el método que llamas, funciona.
*"Si camina como pato y hace cuac, es un pato."*

```python
class Pato:
    def hablar(self): return "Cuac"

class Robot:
    def hablar(self): return "Bip"

for x in [Pato(), Robot()]:
    print(x.hablar())     # no necesitan una interfaz común
```

### Métodos especiales ("dunder")

Equivalen a sobrescribir `toString`, `equals`, `compareTo`, etc.

| Python | Java | Se usa con |
|---|---|---|
| `__str__` | `toString()` | `print(obj)`, `str(obj)` |
| `__repr__` | — | representación para depurar |
| `__eq__` | `equals()` | `a == b` |
| `__hash__` | `hashCode()` | usar en `set`/`dict` |
| `__lt__` | `compareTo()` | `a < b`, `sorted()` |
| `__len__` | `size()` | `len(obj)` |
| `__add__` | — | `a + b` (sobrecarga de operadores) |

```python
class Punto:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __eq__(self, otro):
        return self.x == otro.x and self.y == otro.y

    def __add__(self, otro):
        return Punto(self.x + otro.x, self.y + otro.y)


print(Punto(1, 2) + Punto(3, 4))   # (4, 6)
```

### `dataclass` (como `record` de Java)

Genera `__init__`, `__repr__` y `__eq__` automáticamente:
```python
from dataclasses import dataclass

@dataclass
class Alumno:
    nombre: str
    nota: float = 0.0


a = Alumno("Ana", 90)
print(a)                  # Alumno(nombre='Ana', nota=90)
a == Alumno("Ana", 90)    # True
```

---

## 14. Excepciones

```java
try {
    int r = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println("Error: " + e.getMessage());
} finally {
    System.out.println("fin");
}
```
```python
try:
    r = 10 / 0
except ZeroDivisionError as e:
    print(f"Error: {e}")
except (ValueError, TypeError):
    print("valor o tipo inválido")
else:
    print("sin errores")       # solo si no hubo excepción
finally:
    print("fin")
```

Lanzar (`throw` → `raise`):
```python
def dividir(a, b):
    if b == 0:
        raise ValueError("b no puede ser 0")
    return a / b
```

Excepción propia:
```python
class SaldoInsuficienteError(Exception):
    pass

raise SaldoInsuficienteError("No alcanza")
```

No hay excepciones "checked": no existe `throws`.

Excepciones comunes:

| Python | Cuándo |
|---|---|
| `ValueError` | `int("abc")` |
| `TypeError` | `"a" + 1` |
| `IndexError` | índice fuera de rango en lista |
| `KeyError` | clave inexistente en dict |
| `ZeroDivisionError` | división entre 0 |
| `AttributeError` | atributo/método inexistente (a veces por `None`) |
| `FileNotFoundError` | archivo no existe |

---

## 15. Módulos, paquetes y `main`

Cada archivo `.py` es un **módulo**. Una carpeta con módulos es un **paquete**.

```
proyecto/
├── main.py
└── utilidades/
    ├── __init__.py      # (opcional desde 3.3, pero recomendable)
    └── matematica.py
```

`utilidades/matematica.py`:
```python
def factorial(n):
    return 1 if n <= 1 else n * factorial(n - 1)
```

`main.py`:
```python
import math                                  # librería estándar
from utilidades.matematica import factorial
from random import randint
import datetime as dt                        # alias

print(math.sqrt(16))     # 4.0
print(factorial(5))      # 120
print(randint(1, 6))
```

### El "main" de Python

Cuando importas un módulo, **todo su código se ejecuta**. Para que cierto código corra solo al ejecutar el archivo directamente:

```python
def main():
    print("programa principal")


if __name__ == "__main__":
    main()
```

`__name__` vale `"__main__"` solo en el archivo que ejecutaste con `python3`.

### Librería estándar útil

| Módulo | Para qué |
|---|---|
| `math` | `sqrt`, `pi`, `floor`, `ceil`, `gcd` |
| `random` | `randint`, `choice`, `shuffle` |
| `datetime` | fechas y horas |
| `os`, `pathlib` | archivos y rutas |
| `sys` | argumentos (`sys.argv`), salir |
| `json` | leer/escribir JSON |
| `collections` | `Counter`, `defaultdict`, `deque` |
| `itertools` | combinaciones, permutaciones |

---

## 16. Archivos

```python
# Escribir
with open("datos.txt", "w", encoding="utf-8") as f:
    f.write("Línea 1\n")
    f.write("Línea 2\n")

# Leer todo
with open("datos.txt", encoding="utf-8") as f:
    contenido = f.read()

# Leer línea por línea
with open("datos.txt", encoding="utf-8") as f:
    for linea in f:
        print(linea.strip())

# Añadir al final
with open("datos.txt", "a", encoding="utf-8") as f:
    f.write("Línea 3\n")
```

`with` cierra el archivo automáticamente (como try-with-resources en Java).

Modos: `"r"` leer, `"w"` escribir (borra contenido), `"a"` añadir, `"rb"`/`"wb"` binario.

JSON:
```python
import json

datos = {"nombre": "Ana", "notas": [90, 85]}
with open("datos.json", "w") as f:
    json.dump(datos, f, indent=2)

with open("datos.json") as f:
    cargado = json.load(f)
```

---

## 17. Type hints

Si extrañas los tipos de Java, puedes anotarlos. **Python no los verifica al ejecutar**, pero el IDE y herramientas como `mypy` sí.

```python
def promedio(notas: list[float]) -> float:
    return sum(notas) / len(notas)


nombre: str = "Ana"
edades: dict[str, int] = {"Ana": 20}
resultado: int | None = None          # puede ser int o None (Optional)
```

Recomendado en proyectos medianos/grandes: hace el código más claro y el autocompletado mejor.

---

## 18. Herramientas: pip y entornos virtuales

`pip` es como Maven/Gradle pero solo para instalar librerías.

Buena práctica: un **entorno virtual** por proyecto (aísla dependencias):

```bash
python3 -m venv .venv            # crear
source .venv/bin/activate        # activar (macOS/Linux)
# .venv\Scripts\activate         # activar (Windows)

pip install requests             # instalar librería
pip freeze > requirements.txt    # guardar dependencias
pip install -r requirements.txt  # instalar desde archivo
deactivate                       # salir del entorno
```

Añade `.venv/` a tu `.gitignore`.

IDEs recomendados: **VS Code** (extensión Python) o **PyCharm** (de JetBrains, parecido a IntelliJ).

---

## 19. Errores típicos de un programador Java

| Error | Correcto |
|---|---|
| `i++` | `i += 1` |
| `true`, `false`, `null` | `True`, `False`, `None` |
| `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| `else if` | `elif` |
| Olvidar `:` al final de `if`/`for`/`def` | `if x > 0:` |
| Olvidar `self` en métodos | `def metodo(self):` |
| Acceder a `nombre` en vez de `self.nombre` | `self.nombre` |
| `"Edad: " + 20` | `f"Edad: {20}"` |
| `lista.length` / `lista.size()` | `len(lista)` |
| `7 / 2` esperando `3` | `7 // 2` |
| `for (int i = 0; ...)` | `for i in range(n):` |
| `new Clase()` | `Clase()` |
| `x == None` | `x is None` |
| `{}` para set vacío | `set()` |
| Sobrecargar métodos | Parámetros por defecto |
| Mezclar tabs y espacios | Solo 4 espacios |

---

## 20. Ejercicios

Resuélvelos en orden. Cada uno practica una sección.

1. **Variables/IO**: Pide nombre y año de nacimiento; imprime `"Hola X, tienes N años"` con f-string.
2. **Condicionales**: Lee una nota (0–100) e imprime `Excelente` (≥90), `Aprobado` (≥51) o `Reprobado`. Valida el rango con comparación encadenada.
3. **Bucles**: Imprime la tabla de multiplicar de un número usando `range`.
4. **Strings**: Determina si una palabra es palíndromo (pista: `s[::-1]`).
5. **Listas**: Lee números separados por espacios; imprime suma, promedio, máximo y la lista ordenada descendente.
6. **Comprehensions**: A partir de `range(1, 21)`, crea una lista con los cuadrados de los impares.
7. **Diccionarios**: Cuenta cuántas veces aparece cada palabra en una frase.
8. **Funciones**: Escribe `es_primo(n)` y úsala para listar los primos menores a 100.
9. **POO**: Crea `CuentaBancaria` con `depositar`, `retirar` (lanza excepción si no hay saldo) y `__str__`.
10. **Herencia**: `Figura` abstracta con `area()`; subclases `Rectangulo` y `Circulo`. Recorre una lista de figuras e imprime sus áreas.
11. **Archivos**: Guarda una lista de alumnos y notas en un JSON y luego léela para calcular el promedio.

<details>
<summary>Solución ejercicio 4 y 7 (intenta antes de ver)</summary>

```python
def es_palindromo(palabra):
    p = palabra.lower().replace(" ", "")
    return p == p[::-1]

print(es_palindromo("Anita lava la tina"))   # True


frase = "el perro y el gato y el loro"
conteo = {}
for palabra in frase.split():
    conteo[palabra] = conteo.get(palabra, 0) + 1
print(conteo)   # {'el': 3, 'perro': 1, 'y': 2, 'gato': 1, 'loro': 1}
```
</details>

---

## 21. Chuleta Java → Python

| Java | Python |
|---|---|
| `System.out.println(x)` | `print(x)` |
| `System.out.print(x)` | `print(x, end="")` |
| `Scanner.nextLine()` | `input()` |
| `Integer.parseInt(s)` | `int(s)` |
| `String.valueOf(n)` | `str(n)` |
| `s.length()` | `len(s)` |
| `s.charAt(i)` | `s[i]` |
| `s.substring(a, b)` | `s[a:b]` |
| `s.equals(t)` | `s == t` |
| `s.contains(t)` | `t in s` |
| `s.trim()` | `s.strip()` |
| `new ArrayList<>()` | `[]` |
| `list.add(x)` | `lista.append(x)` |
| `list.get(i)` | `lista[i]` |
| `list.size()` | `len(lista)` |
| `new HashMap<>()` | `{}` |
| `map.put(k, v)` | `d[k] = v` |
| `map.getOrDefault(k, d)` | `d.get(k, d)` |
| `new HashSet<>()` | `set()` |
| `Collections.sort(list)` | `lista.sort()` |
| `Math.max(a, b)` | `max(a, b)` |
| `Math.pow(a, b)` | `a ** b` |
| `Math.abs(x)` | `abs(x)` |
| `for (T x : col)` | `for x in col:` |
| `for (int i=0;i<n;i++)` | `for i in range(n):` |
| `this` | `self` |
| `super(...)` | `super().__init__(...)` |
| `extends A` | `class B(A):` |
| `instanceof` | `isinstance(obj, Clase)` |
| `toString()` | `__str__` |
| `throw new E(...)` | `raise E(...)` |
| `catch (E e)` | `except E as e:` |
| `a ? b : c` | `b if a else c` |
| `x -> x * 2` | `lambda x: x * 2` |
| `import java.util.*;` | `import modulo` / `from modulo import algo` |

---

### Recursos para seguir

- Tutorial oficial (en español): https://docs.python.org/es/3/tutorial/
- Guía de estilo PEP 8: https://peps.python.org/pep-0008/
- Práctica: ejercicios en https://www.hackerrank.com/domains/python o https://exercism.org/tracks/python
