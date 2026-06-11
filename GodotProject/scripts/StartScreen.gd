extends Control

@onready var enter_button := $CenterContainer/MainVBox/EnterButton
@onready var title_label := $CenterContainer/MainVBox/TitlePanel/TitleLabel

func _ready() -> void:
    title_label.add_theme_color_override("font_color", Color(0.95, 0.82, 0.35))
    title_label.add_theme_font_size_override("font_size", 92)

    var button_style := StyleBoxFlat.new()
    button_style.bg_color = Color(0.08, 0.4, 0.18, 1)
    button_style.border_color = Color(0.94, 0.76, 0.25, 1)
    button_style.border_width_all = 3
    button_style.content_margin_left = 20
    button_style.content_margin_right = 20
    button_style.content_margin_top = 16
    button_style.content_margin_bottom = 16

    enter_button.add_theme_stylebox_override("normal", button_style)
    enter_button.add_theme_stylebox_override("hover", button_style)
    enter_button.add_theme_stylebox_override("pressed", button_style)
    enter_button.add_theme_color_override("font_color", Color(1, 1, 1))
    enter_button.pressed.connect(on_enter_pressed)

func on_enter_pressed() -> void:
    get_tree().change_scene("res://scenes/GameScreen.tscn")
