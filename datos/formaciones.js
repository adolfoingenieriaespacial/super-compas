/* Las formaciones, para los equipos y para quien juega: salen todas al escoger la propia.
     el nombre; qué da y qué quita, en una línea; y los diez puestos, de atrás hacia adelante: de una banda a la otra, del marco propio al de enfrente (los dos de 0 a 1) y la camisa.
     El 9 va siempre de penúltimo, y los tres últimos son los que están más adelante. Los que tienen menos de 0.3 a lo largo son defensas.
     Al final, si hace falta: suben, cuando su equipo tiene la bola, los de las bandas y el 10 se van arriba, para que el 9 no quede solo; fijos, el defensa del medio nunca sale de su línea */
formacion('4-3-3', 'Tres arriba y las bandas abiertas. La más pareja.',
  [[0.13, 0.20, 3], [0.37, 0.15, 4], [0.63, 0.15, 5], [0.87, 0.20, 2], [0.27, 0.43, 8], [0.50, 0.35, 6], [0.73, 0.43, 10], [0.15, 0.70, 11], [0.50, 0.76, 9], [0.85, 0.70, 7]]);
formacion('4-4-2', 'Dos líneas de cuatro y dos puntas. Muy ordenada.',
  [[0.13, 0.20, 3], [0.37, 0.15, 4], [0.63, 0.15, 5], [0.87, 0.20, 2], [0.37, 0.39, 8], [0.63, 0.39, 6], [0.88, 0.50, 7], [0.12, 0.50, 11], [0.37, 0.76, 9], [0.63, 0.70, 10]]);
formacion('4-2-3-1', 'Dos que cuidan, y el 10 suelto detrás del 9.',
  [[0.13, 0.20, 3], [0.37, 0.15, 4], [0.63, 0.15, 5], [0.87, 0.20, 2], [0.31, 0.40, 8], [0.69, 0.40, 6], [0.50, 0.57, 10], [0.14, 0.64, 11], [0.50, 0.77, 9], [0.86, 0.64, 7]]);
formacion('3-4-3', 'Toda para adelante. Atrás quedan tres.',
  [[0.25, 0.16, 4], [0.50, 0.13, 6], [0.75, 0.16, 5], [0.09, 0.44, 3], [0.91, 0.44, 2], [0.37, 0.39, 8], [0.63, 0.44, 10], [0.18, 0.70, 11], [0.50, 0.77, 9], [0.82, 0.70, 7]], { fijos: true });
formacion('3-5-2', 'Cinco en el medio, para tener la bola. Cuidá las bandas.',
  [[0.25, 0.16, 4], [0.50, 0.13, 6], [0.75, 0.16, 5], [0.08, 0.37, 3], [0.92, 0.37, 2], [0.32, 0.38, 8], [0.68, 0.38, 7], [0.50, 0.49, 10], [0.62, 0.77, 9], [0.36, 0.72, 11]]);
formacion('5-4-1', 'Cinco atrás, y al contragolpe. El 9 queda solo.',
  [[0.09, 0.25, 3], [0.30, 0.18, 4], [0.50, 0.12, 6], [0.70, 0.18, 5], [0.91, 0.25, 2], [0.38, 0.37, 8], [0.62, 0.41, 10], [0.13, 0.50, 11], [0.50, 0.74, 9], [0.87, 0.50, 7]], { suben: true });
