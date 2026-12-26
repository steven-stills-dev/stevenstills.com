# tuning.gd
class_name Tuning

const NORMAL := {
	meter = 2.08, hook_window = 0.75,
	tall = 0.26, lift = 3.2, fall = 2.6, loss = 0.22,
	speed = 0.32, speed_step = 0.22,
	turns = 0.7, turns_step = 0.45,
}
const EASIER := {
	meter = 1.04, hook_window = INF,
	tall = 0.36, lift = 2.0, fall = 1.8, loss = 0.08,
	speed = 0.24, speed_step = 0.14,
	turns = 0.6, turns_step = 0.3,
}
