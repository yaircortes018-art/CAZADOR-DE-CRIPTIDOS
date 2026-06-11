# Proyecto Godot - Cazador de Criptidos

Este proyecto contiene la pantalla de entrada del juego, basada en la imagen de inicio.

## Archivos principales
- `project.godot`: archivo del proyecto Godot.
- `scenes/StartScreen.tscn`: escena de entrada con el botón `ENTRAR`.
- `scripts/StartScreen.gd`: script que controla el estilo y la acción del botón.
- `scenes/GameScreen.tscn`: escena de destino después de presionar el botón.

## Cómo usar
1. Abre `GodotProject/project.godot` en Godot 4.2.
2. Ejecuta el proyecto.
3. Presiona `ENTRAR` para ir a la escena de juego.

## Personalizar la imagen
- Si quieres usar tu propia imagen de fondo, agrega el archivo en `GodotProject/assets/` y reemplaza el nodo `Background` por un `TextureRect`.
- También puedes editar el texto y colores dentro de `scenes/StartScreen.tscn` o `scripts/StartScreen.gd`.
