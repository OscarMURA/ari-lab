---
license: cc-by-4.0
language:
- es
---

# Resumen del conjunto de datos

Traducción revisada al español latinoamericano del conjunto de datos [BANKING77](https://huggingface.co/datasets/PolyAI/banking77). El conjunto de datos consta de consultas en línea realizadas en sistemas de banca conversacional, etiquetadas según sus intenciones correspondientes. Según la documentación original, las 13 083 consultas que componen el conjunto de datos están relacionadas con la atención al cliente y se etiquetaron con 77 intenciones diferentes. El objetivo principal es facilitar el análisis contextual y específico del dominio, en particular en las tareas de clasificación, detección y verificación de intenciones. El proceso de traducción implicó el uso un gran modelo de lenguaje (Modelo GPT: gpt 3.5-turbo) y revisión manual.

### Tareas soportadas
Clasificación, detección y verificación de intenciones.

## Idioma
Español latinoamericano

## Estructura del conjunto de datos

### Instancias de datos

Este es un ejemplo de una instancia de conjunto de datos:  

> ```
> {  
> 'frase': 'Pedí una tarjeta pero no ha llegado. ¡Ayuda por favor\!'  
> ‘rotulo’: 12, \# entero correspondiente a la intención “llegada\_de\_la\_tarjeta”  
> 'cambiado': 1 \# indicación que hubo un cambio sobre la traducción hecha por el modelo  
> }
> ```

### Campos de datos

*frase*: Cadena con la consulta en español latinoamericano  
*rotulo*: Uno de los rótulos de intención marcadas en el rango \[0-76\]  
*cambiado*: Valor booleano que indica si la traducción realizada por el modelo GPT se corrigió durante el proceso de revisión. Los valores 0 indican que no hay cambios y los valores 1 indican que sí los hay.

### Etiquetas

Las interacciones se asignan al campo de etiqueta de la siguiente manera:

| Rótulo | Intención (categoría) |
| :---- | :---- |
| 1 | activar\_mi\_tarjeta |
| 2 | limite\_de\_edad |
| 3 | apple\_pay\_o\_google\_pay |
| 4 | soporte\_atm |
| 5 | recarga\_automatica |
| 6 | saldo\_no\_actualizado\_despues\_de\_la\_transferencia\_bancaria |
| 7 | saldo\_no\_actualizado\_despues\_de\_deposito\_de\_cheque\_o\_efectivo |
| 8 | beneficiario\_no\_permitido |
| 9 | cancelar\_transferencia |
| 10 | tarjeta\_a\_punto\_de\_expirar |
| 11 | aceptacion\_de\_tarjeta |
| 12 | llegada\_de\_la\_tarjeta |
| 13 | estimacion\_de\_entrega\_de\_tarjeta |
| 14 | vinculacion\_de\_tarjeta |
| 15 | tarjeta\_no\_funciona |
| 16 | comision\_por\_pago\_con\_tarjeta |
| 17 | pago\_con\_tarjeta\_no\_reconocido |
| 18 | pago\_con\_tarjeta\_tasa\_de\_cambio\_incorrecta |
| 19 | tarjeta\_tragada |
| 20 | cargo\_por\_retiro\_en\_efectivo |
| 21 | retiro\_de\_efectivo\_no\_reconocido |
| 22 | cambiar\_pin |
| 23 | tarjeta\_comprometida |
| 24 | sin\_contacto\_no\_funciona |
| 25 | soporte\_del\_pais |
| 26 | pago\_con\_tarjeta\_rechazado |
| 27 | retiro\_de\_efectivo\_rechazado |
| 28 | transferencia\_rechazada |
| 29 | pago\_por\_débito\_directo\_no\_reconocido |
| 30 | limites\_de\_tarjeta\_temporal |
| 31 | editar\_datos\_personales |
| 32 | cargo\_por\_cambio |
| 33 | tasa\_de\_cambio |
| 34 | cambio\_divisa\_via\_application |
| 35 | cargo\_extra\_en\_el\_estado\_de\_cuenta |
| 36 | transferencia\_fallida |
| 37 | soporte\_de\_moneda\_fiduciaria |
| 38 | obtener\_tarjeta\_virtual\_temporal |
| 39 | obtener\_tarjeta\_fisica |
| 40 | obtener\_tarjeta\_de\_repuesto |
| 41 | obtener\_tarjeta\_virtual |
| 42 | tarjeta\_perdida\_o\_robada |
| 43 | telefono\_perdido\_o\_robado |
| 44 | solicitar\_tarjeta\_fisica |
| 45 | codigo\_de\_acceso\_olvidado |
| 46 | pago\_con\_tarjeta\_pendiente |
| 47 | retiro\_de\_efectivo\_pendiente |
| 48 | recarga\_pendiente |
| 49 | transferencia\_pendiente |
| 50 | pin\_bloqueado |
| 51 | recibir\_dinero |
| 52 | reembolso\_no\_aparece |
| 53 | solicitar\_reembolso |
| 54 | pago\_con\_tarjeta\_revertido |
| 55 | tarjetas\_y\_monedas\_admitidas |
| 56 | cerrar\_cuenta |
| 57 | recarga\_por\_transferencia\_bancaria |
| 58 | recarga\_por\_cargo\_a\_tarjeta |
| 59 | recarga\_con\_efectivo\_o\_cheque |
| 60 | recarga\_fallida |
| 61 | limites\_de\_recarga |
| 62 | recarga\_revertida |
| 63 | recargar\_con\_tarjeta |
| 64 | transaccion\_cobrada\_dos\_veces |
| 65 | tarifa\_de\_transferencia\_cobrada |
| 66 | transferir\_a\_cuenta |
| 67 | transferencia\_no\_recibida\_por\_el\_destinatario |
| 68 | tiempo\_de\_transferencia |
| 69 | no\_se\_puede\_verificar\_la\_identidad |
| 70 | verificar\_mi\_identidad |
| 71 | verificar\_origen\_de\_fondos |
| 72 | verificar\_recarga |
| 73 | tarjeta\_virtual\_no\_funciona |
| 74 | visa\_o\_mastercard |
| 75 | por\_que\_verificar\_identidad |
| 76 | monto\_incorrecto\_de\_efectivo\_recibido |
| 77 | tasa\_de\_cambio\_incorrecta\_para\_retiro\_de\_efectivo |

### Divisão dos dados

Os dados são separados nos subconjuntos de treino e teste, da seguinte forma:

| Estadística | Entrenamiento | Prueba |
| :---- | :---- | :---- |
| Número de instancias | 10 003 | 3 080 |
| Largo medio de las frases (en caracteres) | 67.1 | 61.4 |
| Número de intenciones | 77 | 77 |
| Número de dominios | 1 | 1 |

## Descripción

El conjunto de datos BANKING77 se creó para aproximarse con precisión a situaciones de la vida real. El contexto de este conjunto de datos es único: el ámbito bancario. Por lo tanto, puede utilizarse para complementar otros conjuntos de datos multidominio. Las traducciones del conjunto de datos BANKING77-ES-LA se realizaron inicialmente de forma automática mediante modelos GPT y posteriormente fueron revisadas por un equipo de seis investigadores (hablantes nativos de español latinoamericano). Esta revisión verificó principalmente la corrección de las oraciones en portugués y su idoneidad para hablantes nativos de portugués. Las oraciones que no se tradujeron correctamente o adecuadamente y, por lo tanto, requirieron corrección, se marcan en el conjunto de datos. Un total de 13083 oraciones requirieron corrección, lo que representa aproximadamente el 21% del conjunto total de datos (subconjunto de entrenamiento \+ subconjunto de prueba).

### Descargos de responsabilidad

La traducción y la posterior revisión por parte del equipo no tuvieron como objetivo mejorar la calidad del contenido de cada oración. El objetivo fue mantener la semántica de la oración original en la oración traducida, corrigiendo los problemas relacionados con las reglas del idioma español y su uso natural (en países latinoamericanos) causados por la traducción automática. Para lograr una aproximación más precisa a la realidad, se conservaron los errores gramaticales y/o problemas relacionados con la semántica de la oración presentes en el conjunto de datos original. Los proyectos que implican traducciones, en general, presentan problemas inherentes a las características particulares de cada idioma involucrado en el proceso. Un problema recurrente en la traducción del inglés al portugués es el uso del género. Palabras que no tienen género en inglés sí lo tienen en español, como "married". Esta palabra fue traducida como "casado(a)" por el modelo GPT, lo que añade un significado a la oración que anteriormente carecía. Durante la revisión, el revisor humano mantuvo o modificó el género arbitrariamente. También se mantuvo el estilo de lenguaje cotidiano de la frase original en Inglés, como por ejemplo el uso de mayúsculas para mostrar intención de énfasis o estilo de puntuación.  Investigaciones previas con el conjunto de datos BANKING77 plantearon algunos problemas con las etiquetas utilizadas y el proceso de anotación adoptado. Cabe destacar el artículo "Errores de etiquetas en BANKING77" (Ying & Thomas, insights 2022), que ofrece un buen análisis de los posibles problemas que pueden surgir al manipular el conjunto de datos. Para fines de análisis comparativo, este esfuerzo de traducción se centró en mantener la fidelidad al conjunto de datos original. Por lo tanto, ninguno de los problemas identificados en la investigación citada se tuvo en cuenta en el proceso de traducción del conjunto de datos.

### Información sobre licencias

Creative Commons Attribution 4.0 International

### Información sobre citas

Cita del conjunto de datos Banking77-ESLA

@misc{banking77-esla,  
author       \= "Maita, A. R. C. and Rivadeneyra-Vera, C., and Choque-Soto, V.M. and Zuniga-Rojas, G. and Rojas-Krugger, E.M. and Chire, J.E.S.",  
title        \= "BANKING77-ESLA: Conjunto de datos del ámbito financiero traducido al español latinoamericano",  
howpublished \= "Hugging Face",  
month      \= "jul.",  
year         \= "2025",  
note        \= "Programa de Becas Itaú (PBI) \- Centro de Ciencia de Datos POLI/USP. Apoyo \-  Itaú Unibanco S.A."  
}

### Información sobre el conjunto de datos original

Conjunto de datos original: https://huggingface.co/datasets/PolyAI/banking77

### Artículo relacionado con el conjunto de datos original

> ```bibtex
> @inproceedings{Casanueva2020,  
> author \= {I{\\\~{n}}igo Casanueva and Tadas Temcinas and Daniela Gerz and Matthew Henderson and Ivan Vulic},  
> title       \= {Efficient Intent Detection with Dual Sentence Encoders},  
> year     \= {2020},  
> month  \= {mar},  
> note     \= {Data available at https://github.com/PolyAI-LDN/task-specific-datasets},  
> url         \= {https://arxiv.org/abs/2003.04807},  
> booktitle   \= {Proceedings of the 2nd Workshop on NLP for ConvAI \- ACL 2020}  
> }
> ```