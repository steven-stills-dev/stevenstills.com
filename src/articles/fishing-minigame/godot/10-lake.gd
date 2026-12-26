# lake.gd
@onready var water: Water = $Water
@onready var word: Label = $Word

func go(next: int) -> void:
	state = next
	clock = 0.0
	lifting = state == CHARGE
	match state:
		FLY:
			cast.emit()
		BITE:
			water.splash(spot(), 350.0)
		FIGHT:
			fight = Fight.new(kind, tuning)
			fish.polygon = kind.outline
			say("Hooked")
		CAUGHT:
			landed.emit(kind)
			card.color = kind.card
			water.splash(JETTY, 600.0)
			shake(3.0 + 4.0 * kind.size)
			freeze(0.05 + 0.03 * kind.size)
		LOST:
			landed.emit(null)
			say("Missed")

func freeze(time: float) -> void:
	Engine.time_scale = 0.05
	await get_tree().create_timer(time, true, false, true).timeout
	Engine.time_scale = 1.0

func shake(push: float) -> void:
	if not shaking:
		return
	var rock := create_tween()
	for i in 8:
		push *= -0.7
		rock.tween_property(self, "offset:y", push, 0.03)
	rock.tween_property(self, "offset:y", 0.0, 0.03)

func say(text: String) -> void:
	word.text = text
	word.modulate.a = 1.0
	var fade := create_tween()
	fade.tween_interval(0.6)
	fade.tween_property(word, "modulate:a", 0.0, 0.4)
