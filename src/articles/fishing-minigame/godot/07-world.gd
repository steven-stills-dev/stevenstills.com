# world.gd
const SAVE := "user://fishing.save"
var bait := 8
var bag := []

func _ready() -> void:
	var file := FileAccess.open(SAVE, FileAccess.READ)
	if file:  # there isn't one the first time
		bait = file.get_var()
		bag = file.get_var()

func use_bait() -> void:
	bait -= 1
	save()

func keep(fish: FishKind) -> void:
	bag.append(fish.name)
	save()

func save() -> void:
	var file := FileAccess.open(SAVE + ".new", FileAccess.WRITE)
	file.store_var(bait)
	file.store_var(bag)
	file.close()
	DirAccess.rename_absolute(SAVE + ".new", SAVE)
