                   EJERCICIO 4
Características de la POO Utilizadas
Esta solución aprovecha la POO para estructurar el programa en componentes bien definidos, logrando que cada objeto hace una cosa bien y bajo acoplamiento (los objetos dependen poco entre sí).

1. Encapsulamiento 
El encapsulamiento es el pilar más evidente. Consiste en agrupar datos y el comportamiento que manipula esos datos dentro de una sola unidad (el prototipo o "clase"), ocultando los detalles internos de implementación.

Prototipo: Task 

Agrupa propiedades (title, status, dueDate) con métodos de presentación (formatDate, getDifficultyStars).Aca una tarea sabe cómo formatearse y calcular su dificultad sin que el objeto App tenga que preocuparse por la lógica de fechas o los caracteres de estrella.

TaskManager	: Agrupa la lista de tareas (this.tasks) y el mecanismo de persistencia (_load, _save, _ensureStorage).	El App solo llama a métodos públicos como addTask(data) o fetchTasks(). No sabe si los datos se guardan en un archivo JSON, una base de datos o en memoria. Este detalle de almacenamiento está encapsulado.

App	: Encapsula la lógica de la Interfaz de Línea de Comandos (CLI) y el estado de readline.	Este objeto se encarga del flujo (handleMainMenu) y la interacción con el usuario, usando this.taskManager sin acceder a los archivos de almacenamiento directamente.

2. Abstracción 
La abstracción se basa en el encapsulamiento. Consiste en mostrar solo la interfaz esencial y ocultar la complejidad detrás de métodos claros.

TaskManager: El objeto App interactúa con el TaskManager a un alto nivel de abstracción. Por ejemplo, al llamar a this.taskManager.fetchTasks(), el App simplemente espera un array de tareas y no necesita saber que el TaskManager ejecutó fs.readFileSync y JSON.parse internamente para cargarlas desde el disco.

Task: Cuando el App muestra los detalles de una tarea, llama a task.getDifficultyStars(). Esta es una interfaz limpia que abstrae el proceso de convertir el número de dificultad (1-5) en una cadena visual de estrellas.

Características de la POO No Utilizadas : 
Los otros dos pilares de la POO no fueron implementados, ya que la aplicación no los requería.

3. Herencia 
La herencia permite crear nuevas "clases" a partir de otras, compartiendo propiedades y métodos.

Razón de la No Implementación y Fundamentación :
Simplicidad del Modelo	Solo existe una entidad fundamental: Task. No hay subtipos con comportamiento especializado, como podría ser una TaskPrioritaria o una TaskRecurrente que necesitarían heredar de Task.

Composición Suficiente	La relación entre App y TaskManager es de Composición (un objeto contiene otro). App simplemente utiliza los servicios de TaskManager. Esto es más flexible y se prefiere sobre la herencia en muchos diseños de JavaScript.

4. Polimorfismo 
El polimorfismo permite que diferentes objetos respondan a la misma llamada de método de maneras distintas (ej., un método dibujar() se comporta diferente en un objeto Círculo que en un objeto Cuadrado).

Razón de la No Implementación y su Fundamentación

Roles Desacoplados:	Los prototipos Task, TaskManager y App tienen responsabilidades muy diferentes y no comparten un método de interfaz común que deba ser implementado de forma variada.

No hay Estructuras Intercambiables :	En este programa, no tenemos dos o más objetos que cumplan el mismo rol (por ejemplo, un JsonStorageManager y un DatabaseManager) que tendrían que implementar el mismo método (guardarDatos()). Si se hubiera creado la opción de usar almacenamiento JSON o Firebase de forma intercambiable, se requeriría polimorfismo.


                    EJERCICIO 1

Este análisis aplica los componentes de un paradigma (según Thomas S. Kuhn) al modelo de Programación Orientada a Objetos (POO) basado en prototipos en JavaScript (uso de funciones constructoras y 'prototype').

Generalizaciones Simbólicas: ¿Cuáles son las reglas escritas del lenguaje?

Las generalizaciones simbólicas son las leyes o definiciones formales que rigen la estructura y el comportamiento de la POO en JavaScript.

Función Constructora: Regla fundamental. Una función utilizada con la palabra clave new (new MiClase()). Su propósito es inicializar las propiedades de una nueva instancia de objeto usando this.

Objeto 'prototype': Un objeto especial que se adjunta a cada función constructora. Todo el comportamiento (métodos) de una "clase" debe ser definido aquí (MiClase.prototype.metodo = function() {...}) para ser compartido eficientemente por todas las instancias.

Mecanismo de Prototipos (Cadena de Prototipos): Regla de búsqueda. Cuando se accede a una propiedad o método en un objeto, si no se encuentra allí, JavaScript busca automáticamente en el objeto enlazado por el prototipo (el __proto__ interno). Esta es la base de la herencia en JavaScript.

Operador 'new': Una regla sintáctica que garantiza que, al crear un objeto, se establece correctamente el enlace prototípico entre la nueva instancia y el prototype del constructor, y que la función constructora se ejecuta en el contexto de la nueva instancia (this).

Palabra clave 'this': Regla contextual. Su valor es dinámico y depende de la forma en que se invoca la función. Dentro de un método de prototipo, this se refiere a la instancia que llamó al método.

Creencias de los Profesionales: ¿Qué características particulares del lenguaje se cree que son "mejores" que en otros lenguajes?

Estas son las convicciones o valores aceptados en la comunidad que definen la superioridad percibida de este modelo frente a otros paradigmas de clases (como Java o C++).

Mayor Flexibilidad y Dinamismo: Se cree que el modelo de prototipos es intrínsecamente más flexible. Permite añadir nuevos métodos a un objeto ya creado, o incluso a todo el prototype de una "clase", en tiempo de ejecución, lo cual es difícil o imposible en lenguajes basados en clases estáticas.

Ahorro de Memoria por Delegación: La creencia es que, dado que los métodos se definen solo una vez en el objeto prototype y las instancias simplemente delegan la llamada (no tienen copias del método), se logra una mayor eficiencia en memoria, especialmente con miles de objetos.

Soporte Nativo de Composición: Muchos desarrolladores de JavaScript valoran que el modelo de prototipos fomenta naturalmente la composición sobre la herencia jerárquica rígida. La herencia prototípica es vista como un mecanismo de delegación, lo que es conceptualmente más simple y poderoso.

Simplificación de la Herencia: La herencia prototípica es considerada "más simple" porque se reduce a un solo concepto: enlazar objetos. No requiere una sintaxis compleja de class, extends, super (como antes de ES6), promoviendo la idea de que "la herencia es simplemente delegación".

Fundamento Verdadero del Lenguaje: Existe la creencia de que las clases introducidas en ES6 son solo "azúcar sintáctico". Por lo tanto, dominar la POO basada en prototipos es visto como el camino para entender la mecánica real y más profunda de JavaScript.

