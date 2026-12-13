// Plantillas reales de Aprendizaje Autónomo (Anexo A) y Guías Conceptuales Teóricas (Anexo C)
export const AUTONOMY_TEMPLATES = {
  "m1_goal_v2": {
    "levelId": 1,
    "moment": "before",
    "order": 1,
    "dimension": "goal_setting",
    "format": "goal_cards",
    "prompt": "¿Qué quieres fortalecer hoy?",
    "options": [
      {
        "id": "understand",
        "label": "Comprender los porcentajes",
        "icon": "book"
      },
      {
        "id": "solve",
        "label": "Comparar cantidades",
        "icon": "calc"
      },
      {
        "id": "explain",
        "label": "Explicar mis decisiones",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige una meta para este módulo.",
      "multiple": false
    }
  },
  "m1_time_v2": {
    "levelId": 1,
    "moment": "after",
    "order": 2,
    "dimension": "time_management",
    "format": "estimated_time",
    "prompt": "¿Cuánto tiempo crees que necesitarás para este reto?",
    "options": [
      {
        "id": "five",
        "label": "5 minutos",
        "icon": "clock"
      },
      {
        "id": "ten",
        "label": "10 minutos",
        "icon": "clock"
      },
      {
        "id": "fifteen",
        "label": "15 minutos",
        "icon": "clock"
      },
      {
        "id": "twenty",
        "label": "20 minutos",
        "icon": "clock"
      }
    ],
    "visual": {
      "layout": "minutes",
      "context": "Es una estimación personal, no un límite de tiempo.",
      "multiple": false
    }
  },
  "m1_evaluation_v2": {
    "levelId": 2,
    "moment": "after",
    "order": 3,
    "dimension": "learning_evaluation",
    "format": "perceived_autonomy",
    "prompt": "¿Podrías calcular un descuento sin ayuda?",
    "options": [
      {
        "id": "much_help",
        "label": "Necesito apoyo",
        "icon": "low"
      },
      {
        "id": "some_help",
        "label": "Con alguna ayuda",
        "icon": "mid"
      },
      {
        "id": "no_help",
        "label": "Por mi cuenta",
        "icon": "high"
      }
    ],
    "visual": {
      "layout": "scale",
      "context": "Piensa en los niveles anteriores.",
      "multiple": false
    }
  },
  "m1_reflection_v2": {
    "levelId": 3,
    "moment": "after",
    "order": 4,
    "dimension": "self_reflection",
    "format": "strategy_selection",
    "prompt": "¿Qué estrategia usarías en un nuevo reto?",
    "options": [
      {
        "id": "concept",
        "label": "Revisar los datos",
        "icon": "book"
      },
      {
        "id": "procedure",
        "label": "Comprobar mis cálculos",
        "icon": "list"
      },
      {
        "id": "verify",
        "label": "Explicar mi procedimiento",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige una acción para continuar aprendiendo.",
      "multiple": false
    }
  },
  "m2_goal_v2": {
    "levelId": 1,
    "moment": "before",
    "order": 1,
    "dimension": "goal_setting",
    "format": "goal_cards",
    "prompt": "¿Cuál será tu objetivo en este desafío?",
    "options": [
      {
        "id": "understand",
        "label": "Comprender las ecuaciones",
        "icon": "book"
      },
      {
        "id": "solve",
        "label": "Resolver con mayor precisión",
        "icon": "calc"
      },
      {
        "id": "explain",
        "label": "Comprobar mis soluciones",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige una meta para este módulo.",
      "multiple": false
    }
  },
  "m2_time_v2": {
    "levelId": 1,
    "moment": "after",
    "order": 2,
    "dimension": "time_management",
    "format": "time_perception",
    "prompt": "¿Cómo consideras que aprovechaste tu tiempo?",
    "options": [
      {
        "id": "not_enough",
        "label": "Me faltó tiempo",
        "icon": "clock"
      },
      {
        "id": "enough",
        "label": "Tuve el tiempo necesario",
        "icon": "clock"
      },
      {
        "id": "extra",
        "label": "Me sobró tiempo",
        "icon": "clock"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige la opción que mejor describa tu experiencia o decisión.",
      "multiple": false
    }
  },
  "m2_evaluation_v2": {
    "levelId": 2,
    "moment": "after",
    "order": 3,
    "dimension": "learning_evaluation",
    "format": "perceived_autonomy",
    "prompt": "¿Podrías resolver otra ecuación sin ayuda?",
    "options": [
      {
        "id": "much_help",
        "label": "Necesito apoyo",
        "icon": "low"
      },
      {
        "id": "some_help",
        "label": "Con alguna ayuda",
        "icon": "mid"
      },
      {
        "id": "no_help",
        "label": "Por mi cuenta",
        "icon": "high"
      }
    ],
    "visual": {
      "layout": "scale",
      "context": "Piensa en los niveles anteriores.",
      "multiple": false
    }
  },
  "m2_reflection_v2": {
    "levelId": 3,
    "moment": "after",
    "order": 4,
    "dimension": "self_reflection",
    "format": "strategy_selection",
    "prompt": "¿Qué necesitas reforzar para resolver nuevas ecuaciones?",
    "options": [
      {
        "id": "concept",
        "label": "Interpretar la expresión",
        "icon": "book"
      },
      {
        "id": "procedure",
        "label": "Organizar los pasos",
        "icon": "list"
      },
      {
        "id": "verify",
        "label": "Verificar la solución",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige una acción para continuar aprendiendo.",
      "multiple": false
    }
  },
  "m3_goal_v2": {
    "levelId": 1,
    "moment": "before",
    "order": 1,
    "dimension": "goal_setting",
    "format": "goal_cards",
    "prompt": "¿Qué habilidad quieres desarrollar?",
    "options": [
      {
        "id": "understand",
        "label": "Interpretar tablas",
        "icon": "book"
      },
      {
        "id": "solve",
        "label": "Relacionar variables",
        "icon": "calc"
      },
      {
        "id": "explain",
        "label": "Explicar patrones",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige una meta para este módulo.",
      "multiple": false
    }
  },
  "m3_time_v2": {
    "levelId": 1,
    "moment": "after",
    "order": 2,
    "dimension": "time_management",
    "format": "time_strategy",
    "prompt": "Si un ejercicio te toma más tiempo del esperado, ¿qué harías?",
    "options": [
      {
        "id": "continue",
        "label": "Seguir intentando resolverlo",
        "icon": "refresh"
      },
      {
        "id": "guide",
        "label": "Consultar la guía del tema",
        "icon": "book"
      },
      {
        "id": "help",
        "label": "Solicitar ayuda",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige la opción que mejor describa tu experiencia o decisión.",
      "multiple": false
    }
  },
  "m3_evaluation_v2": {
    "levelId": 2,
    "moment": "after",
    "order": 3,
    "dimension": "learning_evaluation",
    "format": "perceived_autonomy",
    "prompt": "¿Podrías interpretar una tabla diferente?",
    "options": [
      {
        "id": "much_help",
        "label": "Necesito apoyo",
        "icon": "low"
      },
      {
        "id": "some_help",
        "label": "Con alguna ayuda",
        "icon": "mid"
      },
      {
        "id": "no_help",
        "label": "Por mi cuenta",
        "icon": "high"
      }
    ],
    "visual": {
      "layout": "scale",
      "context": "Piensa en los niveles anteriores.",
      "multiple": false
    }
  },
  "m3_reflection_v2": {
    "levelId": 3,
    "moment": "after",
    "order": 4,
    "dimension": "self_reflection",
    "format": "strategy_selection",
    "prompt": "¿Qué te conviene reforzar después?",
    "options": [
      {
        "id": "concept",
        "label": "Leer los datos",
        "icon": "book"
      },
      {
        "id": "procedure",
        "label": "Identificar relaciones",
        "icon": "list"
      },
      {
        "id": "verify",
        "label": "Explicar los resultados",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige una acción para continuar aprendiendo.",
      "multiple": false
    }
  },
  "m4_goal_v2": {
    "levelId": 1,
    "moment": "before",
    "order": 1,
    "dimension": "goal_setting",
    "format": "goal_cards",
    "prompt": "¿Qué te propones aprender?",
    "options": [
      {
        "id": "understand",
        "label": "Diferenciar área y perímetro",
        "icon": "book"
      },
      {
        "id": "solve",
        "label": "Calcular medidas",
        "icon": "calc"
      },
      {
        "id": "explain",
        "label": "Justificar mis respuestas",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige una meta para este módulo.",
      "multiple": false
    }
  },
  "m4_time_v2": {
    "levelId": 1,
    "moment": "after",
    "order": 2,
    "dimension": "time_management",
    "format": "time_strategy",
    "prompt": "¿Cómo organizarás tu tiempo para resolver el siguiente reto?",
    "options": [
      {
        "id": "order",
        "label": "Resolver en orden",
        "icon": "list"
      },
      {
        "id": "pace",
        "label": "Dar más tiempo a lo difícil",
        "icon": "clock"
      },
      {
        "id": "check",
        "label": "Reservar un momento para comprobar",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige la opción que mejor describa tu experiencia o decisión.",
      "multiple": false
    }
  },
  "m4_evaluation_v2": {
    "levelId": 2,
    "moment": "after",
    "order": 3,
    "dimension": "learning_evaluation",
    "format": "perceived_autonomy",
    "prompt": "¿Podrías decidir cuándo calcular área o perímetro en una situación nueva?",
    "options": [
      {
        "id": "much_help",
        "label": "Necesito apoyo",
        "icon": "low"
      },
      {
        "id": "some_help",
        "label": "Con alguna ayuda",
        "icon": "mid"
      },
      {
        "id": "no_help",
        "label": "Por mi cuenta",
        "icon": "high"
      }
    ],
    "visual": {
      "layout": "scale",
      "context": "Piensa en los niveles anteriores.",
      "multiple": false
    }
  },
  "m4_reflection_v2": {
    "levelId": 3,
    "moment": "after",
    "order": 4,
    "dimension": "self_reflection",
    "format": "strategy_selection",
    "prompt": "¿Qué revisarías antes de resolver otro problema?",
    "options": [
      {
        "id": "concept",
        "label": "Revisar las unidades",
        "icon": "book"
      },
      {
        "id": "procedure",
        "label": "Revisar las fórmulas",
        "icon": "list"
      },
      {
        "id": "verify",
        "label": "Comprobar el procedimiento",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige una acción para continuar aprendiendo.",
      "multiple": false
    }
  },
  "m5_goal_v2": {
    "levelId": 1,
    "moment": "before",
    "order": 1,
    "dimension": "goal_setting",
    "format": "goal_cards",
    "prompt": "¿Qué quieres alcanzar en el último módulo?",
    "options": [
      {
        "id": "understand",
        "label": "Interpretar datos",
        "icon": "book"
      },
      {
        "id": "solve",
        "label": "Calcular probabilidades",
        "icon": "calc"
      },
      {
        "id": "explain",
        "label": "Argumentar conclusiones",
        "icon": "talk"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige una meta para este módulo.",
      "multiple": false
    }
  },
  "m5_time_v2": {
    "levelId": 1,
    "moment": "after",
    "order": 2,
    "dimension": "time_management",
    "format": "time_perception",
    "prompt": "¿Necesitaste más o menos tiempo del que esperabas?",
    "options": [
      {
        "id": "less",
        "label": "Menos del esperado",
        "icon": "clock"
      },
      {
        "id": "expected",
        "label": "Lo que esperaba",
        "icon": "clock"
      },
      {
        "id": "more",
        "label": "Más del esperado",
        "icon": "clock"
      }
    ],
    "visual": {
      "layout": "cards",
      "context": "Elige la opción que mejor describa tu experiencia o decisión.",
      "multiple": false
    }
  },
  "m5_evaluation_v2": {
    "levelId": 2,
    "moment": "after",
    "order": 3,
    "dimension": "learning_evaluation",
    "format": "perceived_autonomy",
    "prompt": "¿Podrías interpretar otra situación de azar sin ayuda?",
    "options": [
      {
        "id": "much_help",
        "label": "Necesito apoyo",
        "icon": "low"
      },
      {
        "id": "some_help",
        "label": "Con alguna ayuda",
        "icon": "mid"
      },
      {
        "id": "no_help",
        "label": "Por mi cuenta",
        "icon": "high"
      }
    ],
    "visual": {
      "layout": "scale",
      "context": "Piensa en los niveles anteriores.",
      "multiple": false
    }
  },
  "m5_reflection_v2": {
    "levelId": 3,
    "moment": "after",
    "order": 4,
    "dimension": "self_reflection",
    "format": "strategy_selection",
    "prompt": "¿Qué estrategia quieres conservar para futuros aprendizajes?",
    "options": [
      {
        "id": "concept",
        "label": "Analizar los datos",
        "icon": "book"
      },
      {
        "id": "procedure",
        "label": "Comprobar resultados",
        "icon": "list"
      },
      {
        "id": "verify",
        "label": "Justificar mis conclusiones",
        "icon": "refresh"
      }
    ],
    "visual": {
      "layout": "list",
      "context": "Elige una acción para continuar aprendiendo.",
      "multiple": false
    }
  }
};

export const STAGE_GENERAL_GUIDE = {
  title: 'Guía Conceptual General · Ruta Saber 11°',
  subtitle: 'Marco teórico y estrategias de resolución para los 5 niveles de entrenamiento',
  sections: [
    {
      code: 'MOD-01',
      title: 'Porcentajes y Descuentos',
      theory: 'Un porcentaje $p\\%$ representa la fracción $\\frac{p}{100}$ respecto a una cantidad base ($100\\%$). Para comparar dos ofertas, calcula siempre el precio final de cada una sobre su propia base; nunca sumes porcentajes de descuentos sucesivos directamente.',
      formula: '\\text{Descuento} = P_0 \\times \\frac{p}{100} \\qquad P_{\\text{final}} = P_0 \\times \\left(1 - \\frac{p}{100}\\right)',
    },
    {
      code: 'MOD-02',
      title: 'Ecuaciones y Equivalencia',
      theory: 'Una ecuación lineal expresa una igualdad entre dos expresiones algebraicas. Toda transformación válida debe aplicarse exactamente igual a ambos miembros de la igualdad. Para comprobar una solución, sustituye el valor en la ecuación original.',
      formula: 'ax + b = c \\implies ax = c - b \\implies x = \\frac{c - b}{a}',
    },
    {
      code: 'MOD-03',
      title: 'Funciones y Relaciones Tabulares',
      theory: 'En una relación lineal $f(x) = mx + b$, el parámetro $b$ indica el valor inicial cuando $x = 0$, mientras que $m$ representa la tasa de cambio constante por cada unidad que aumenta $x$.',
      formula: 'm = \\frac{y_2 - y_1}{x_2 - x_1} \\qquad f(x) = mx + b',
    },
    {
      code: 'MOD-04',
      title: 'Áreas y Perímetros',
      theory: 'El perímetro mide la longitud del contorno de una figura en unidades lineales ($\\text{cm}, \\text{m}$). El área mide la superficie interior cubierta en unidades cuadradas ($\\text{cm}^2, \\text{m}^2$). Al duplicar o triplicar ambos lados, el área crece con el cuadrado del factor.',
      formula: 'P_{\\text{rect}} = 2(b + h) \\qquad A_{\\text{rect}} = b \\times h \\qquad A_{\\text{tri}} = \\frac{b \\times h}{2}',
    },
    {
      code: 'MOD-05',
      title: 'Estadística Descriptiva y Azar',
      theory: 'La media aritmética resume un conjunto de datos repartiendo la suma total en partes iguales, pero no indica que todos los datos sean iguales. En probabilidad simple, el cociente mide frecuencia esperada, no certeza.',
      formula: '\\bar{x} = \\frac{\\sum_{i=1}^{n} x_i}{n} \\qquad P(A) = \\frac{\\text{Casos favorables}}{\\text{Casos posibles}}',
    },
  ],
};

export const MODULE_GUIDES = {
  1: {
    title: 'Marco Teórico · Porcentajes y Comparación de Ofertas',
    concept: 'El porcentaje expresa una razón con denominador 100. Antes de operar, identifica cuál es la cantidad de referencia ($100\\%$). El valor descontado es el ahorro, mientras que el precio final es la diferencia entre el precio inicial y dicho ahorro.',
    formula: '\\text{Ahorro} = \\text{Base} \\times \\frac{\\text{Porcentaje}}{100} \\qquad \\text{Pago Final} = \\text{Base} - \\text{Ahorro}',
    example: 'Ejemplo análogo: Si un libro cuesta 50.000 pesos y tiene $10\\%$ de descuento, el ahorro es $50.000 \\times 0,10 = 5.000$ pesos y se pagan $45.000$ pesos.',
    steps: [
      'Identifica si el enunciado te pide el dinero descontado o el precio final a pagar.',
      'En descuentos sucesivos, aplica el segundo porcentaje sobre el nuevo precio rebajado, nunca sobre el inicial.',
      'Cuando compares dos tiendas, calcula el pago final de cada una por separado.',
    ],
  },
  2: {
    title: 'Marco Teórico · Ecuaciones Lineales y Equivalencia',
    concept: 'Resolver una ecuación consiste en hallar el valor de la incógnita que hace verdadera la igualdad. Si divides o multiplicas un miembro de la ecuación por un número, debes aplicar la operación a todos los términos de ambos lados.',
    formula: 'a(x + k) = c \\implies ax + ak = c \\implies x = \\frac{c - ak}{a}',
    example: 'Ejemplo análogo: Para comprobar si $x = 4$ satisface $2x + 3 = 11$, sustituimos: $2(4) + 3 = 8 + 3 = 11$. Como ambos lados coinciden, es solución.',
    steps: [
      'Traduce cada cantidad del problema: costos variables llevan la incógnita ($x$) y costos fijos se suman una sola vez.',
      'Al dividir una suma entre un número, divide cada sumando individualmente.',
      'Comprueba tu resultado reemplazando el valor hallado en la expresión original.',
    ],
  },
  3: {
    title: 'Marco Teórico · Funciones Lineales, Tablas y Tasas',
    concept: 'Una tabla relaciona valores de entrada ($x$) con valores de salida ($y$). Si la diferencia entre salidas consecutivas es constante cuando $x$ avanza de 1 en 1, la función es lineal.',
    formula: 'y = m \\cdot x + y_0 \\qquad \\text{Distancia} = \\text{Velocidad} \\times \\text{Tiempo}',
    example: 'Ejemplo análogo: Si un tanque empieza con $10\\text{ L}$ ($x=0$) y sube $3\\text{ L}$ cada minuto, su regla es $y = 3x + 10$.',
    steps: [
      'Ubica el valor inicial en la fila donde la variable independiente vale $0$.',
      'Calcula cuánto cambia $y$ cada vez que $x$ aumenta en $1$ unidad.',
      'Verifica la regla probándola con al menos dos filas distintas de la tabla.',
    ],
  },
  4: {
    title: 'Marco Teórico · Magnitudes Geométricas: Perímetro y Área',
    concept: 'Toda figura plana tiene contorno (longitud) y superficie interior (área). Elegir la magnitud correcta depende de si la acción rodea el borde o cubre el interior.',
    formula: 'P = 2(\\text{largo} + \\text{ancho}) \\qquad A_{\\text{rect}} = \\text{largo} \\times \\text{ancho} \\qquad A_{\\text{tri}} = \\frac{\\text{base} \\times \\text{altura}}{2}',
    example: 'Ejemplo análogo: Si los lados de un cuadrado se duplican ($\\times 2$), su perímetro se duplica ($\\times 2$), pero su área se cuadruplica ($2^2 = 4$).',
    steps: [
      'Revisa las unidades de la pregunta: $\\text{cm}$ o $\\text{m}$ indican perímetro; $\\text{cm}^2$ o $\\text{m}^2$ indican área.',
      'Si una figura tiene un recorte interior o en esquina, resta el área recortada al área total.',
      'Dos rectángulos con igual perímetro pueden tener áreas muy distintas.',
    ],
  },
  5: {
    title: 'Marco Teórico · Media Aritmética y Probabilidad Simple',
    concept: 'La media aritmética equilibra los valores de una muestra, pero es sensible a valores extremos y no necesariamente coincide con un dato observado. La probabilidad mide la proporción de casos favorables frente al total de posibilidades.',
    formula: '\\bar{x} = \\frac{x_1 + x_2 + \\dots + x_n}{n} \\qquad P(E) = \\frac{n(E)}{n(\\Omega)}',
    example: 'Ejemplo análogo: Si en una bolsa hay $3$ fichas rojas y $7$ azules, hay $10$ casos posibles en total; la probabilidad de roja es $\\frac{3}{10}$.',
    steps: [
      'Para la media, suma todos los puntajes y divide entre el número total de rondas o datos.',
      'Para el espacio muestral, suma todos los elementos disponibles sin importar su categoría.',
      'Que un evento sea más probable ($P > 0,5$) no garantiza que ocurrirá con seguridad en el siguiente intento.',
    ],
  },
};

export function pickRandomAutonomyQuestion(moduleId, excludeIds = []) {
  const prefix = 'm' + moduleId + '_';
  const candidates = Object.entries(AUTONOMY_TEMPLATES)
    .filter(([key]) => key.startsWith(prefix) && !excludeIds.includes(key))
    .map(([key, tpl]) => ({ id: key, ...tpl }));
  if (!candidates.length) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}
