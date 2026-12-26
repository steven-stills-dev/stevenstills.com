# fish_kind.gd
class_name FishKind
extends Resource

@export var name := ""
@export_range(0, 3) var size := 0  # small to huge
@export_range(1, 5) var hard := 1  # how well it fights
@export var card := Color.WHITE  # says how rare it is
@export var outline: PackedVector2Array  # points around (0, 0)
