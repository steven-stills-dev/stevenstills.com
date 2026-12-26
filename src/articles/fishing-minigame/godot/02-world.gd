# world.gd
extends Node2D

const LAKE := preload("res://lake.tscn")

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("fish") and bait > 0:
		go_fishing()

func go_fishing() -> void:
	var lake: Lake = LAKE.instantiate()
	lake.cast.connect(use_bait, CONNECT_ONE_SHOT)
	add_child(lake)
	get_tree().paused = true
	var fish: FishKind = await lake.landed  # null if it got away
	if fish:
		keep(fish)
	await lake.closed
	lake.queue_free()
	get_tree().paused = false
