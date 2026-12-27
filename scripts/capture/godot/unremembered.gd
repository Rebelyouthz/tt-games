extends "res://tests/skeleton_stage.gd"
## Films Unremembered with Godot's movie writer, one scene a run.
##   godot --path <unremembered> --write-movie out.avi --fixed-fps 30 --resolution 1920x1080 -s film.gd -- --free-roam --scene=duel
## Everything before roll() runs without drawing, so loading costs no frames in the film.
var stats: GDScript
var gui: Node
var t0 := 0

func _initialize() -> void: run.call_deferred()

## Fast forward: eight times the ticks per film frame, each still 1/60 s, and nothing drawn.
func wind(on: bool) -> void:
	RenderingServer.render_loop_enabled = not on
	Engine.max_physics_steps_per_frame = 32
	Engine.physics_ticks_per_second = 480 if on else 60
	Engine.time_scale = 8.0 if on else 1.0

func roll() -> void:
	wind(false)
	t0 = Engine.get_frames_drawn()
	print("ROLL ", Engine.get_process_frames())

func hour(h: float) -> void:
	world.time_of_day = h
	world._apply_time(h)

func tap(action: String) -> void:
	Input.action_press(action)
	await frames(3)
	Input.action_release(action)

func foe(kind: String, at: Vector3, life := 0) -> Node3D:
	var f: Node3D
	if kind.begins_with("skeleton"): f = summon(kind, at)
	else:
		f = load("res://scripts/actors/raider.gd").new()
		f.kind = kind
		f.position = world.to_local(at)
		world.add_child(f)
	if life > 0: f.hp = life
	return f

func alive() -> Array:
	return get_nodes_in_group("enemy").filter(func(e): return is_instance_valid(e) and e is Node3D and e.get("hp") != null and e.hp > 0)

func steer(to: Vector3) -> void:
	for a in [["move_right", to.x > 0.3], ["move_left", to.x < -0.3], ["move_down", to.z > 0.3], ["move_up", to.z < -0.3]]:
		if not InputMap.has_action(a[0]): continue
		if a[1]: Input.action_press(a[0])
		else: Input.action_release(a[0])

## Ash plays: closes in, then mixes light and heavy, never waiting between blows.
func play(seconds: float) -> void:
	var end := Engine.get_physics_frames() + int(seconds * 60)
	var chain := ["attack_light", "attack_light", "attack_heavy", "attack_light", "attack_heavy", "attack_light", "attack_heavy"]
	var i := 0
	while Engine.get_physics_frames() < end:
		stats.hp = maxi(stats.hp, 60)
		var foes := alive()
		foes.sort_custom(func(a, b): return a.global_position.distance_to(hero.global_position) < b.global_position.distance_to(hero.global_position))
		if foes.is_empty():
			steer(Vector3.ZERO)
			await frames(1)
			continue
		var to: Vector3 = (foes[0].global_position - hero.global_position) * Vector3(1, 0, 1)
		if to.length() > 1.45:
			steer(to.normalized())
			await frames(2)
			continue
		steer(Vector3.ZERO)
		hero.facing = to.normalized()
		await tap(chain[i % chain.size()])
		await frames(13 if chain[i % chain.size()] == "attack_light" else 25)
		i += 1
	steer(Vector3.ZERO)

func finisher(kind: String, id: String, side: Camera3D, at: Vector3) -> void:
	for e in get_nodes_in_group("enemy") + get_nodes_in_group("corpse"): e.queue_free()
	hero.teleport(at, Vector3(1, 0, 0))
	var f := foe(kind, at + Vector3(0.95 if kind.begins_with("skeleton") else 1.3, 0.1, 0), 4)
	f.busy = true
	f.def = f.def.duplicate(true)
	f.def.aggro = 0.0
	f._yaw = PI * 0.5 if id in ["arm_spin", "hoist", "knee"] else -PI * 0.5
	await frames(40)
	f.busy = false
	side.global_position = at + Vector3(0.45, 1.15, 4.4)
	side.look_at(at + Vector3(0.45, 0.85, 0))
	side.make_current()
	await frames(6)
	roll()
	load("res://scripts/combat/paired_finisher.gd").start(hero, f, id)
	Engine.time_scale = 0.8
	await frames(150)
	Engine.time_scale = 1.0
	wind(true)

func page(i: int, seconds: float) -> void:
	gui.sheet._select_page(i)
	await frames(int(seconds * 60))

func run() -> void:
	wind(true)
	create_timer(3000, true, false, true).timeout.connect(func(): quit(2))
	var scene := "duel"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--scene="): scene = a.trim_prefix("--scene=")
	await open_stage()
	stats = load("res://scripts/core/player_stats.gd")
	gui = get_first_node_in_group("game_ui")
	var progression: Node = root.get_node("Progression")
	seed(7)
	var home := hero.global_position
	match scene:
		"duel":
			hour(17.6)
			world.camera.distance = 7.0
			for d in [Vector3(2.6, .1, .6), Vector3(-2.8, .1, 1.0), Vector3(1.0, .1, 3.0), Vector3(3.8, .1, -1.6)]: foe("bandit", home + d, 34)
			await frames(30)
			roll()
			await play(11.0)
		"bones":
			hour(21.5)
			world.camera.distance = 6.5
			var at := home + Vector3(0, 0, 3.5)
			hero.teleport(at, Vector3(1, 0, 0))
			foe("skeleton_light", at + Vector3(2.6, .1, 0), 40)
			foe("skeleton_medium", at + Vector3(-2.8, .1, .8), 60)
			foe("skeleton_light", at + Vector3(.6, .1, 2.8), 40)
			await frames(40)
			roll()
			await play(10.0)
		"elite":
			hour(19.2)
			world.camera.distance = 6.0
			var at := home + Vector3(0, 0, 3.5)
			hero.teleport(at, Vector3(1, 0, 0))
			foe("skeleton_elite", at + Vector3(3.2, .1, 0), 150)
			await frames(60)
			roll()
			await play(10.0)
		"finish":
			hour(11.0)
			gui.visible = false
			var side := Camera3D.new()
			side.fov = 34.0
			world.add_child(side)
			var at: Vector3 = world.coast.cell(22, 240) + Vector3(0, .1, 0)
			await finisher("goblin", "hoist", side, at)
			await finisher("bandit_captain", "knee", side, at)
			await finisher("skeleton_light", "throat", side, at)
		"book":
			progression.skill_points = 14
			for id in ["keen_edge", "edge_practice", "edge_practice", "dash_strike", "block", "steady_stance", "thick_skin", "hardy", "hardy"]:
				if progression.skill_defs.has(id): progression.unlock_skill(id, int(progression.skill_defs[id].cost), String(progression.skill_defs[id].kind))
			var quests: Node = root.get_node("Quests")
			var loadout: Node = root.get_node("ActionLoadout")
			quests.notify("flag:spells_unlocked")
			for id: String in loadout.spell_defs:
				quests.notify(String(loadout.spell_defs[id].required_fact))
				loadout.learn_spell(id)
			await frames(60)
			roll()
			gui._open_sheet()
			await frames(150)
			await page(15, 3.6)
			await page(9, 2.6)
			await page(12, 2.6)
			await page(7, 2.6)
		"level":
			hour(12.0)
			hero.teleport(home + Vector3(2.5, .15, 2.5), Vector3(0, 0, 1))
			await frames(90)
			roll()
			await frames(30)
			progression.add_xp(progression.xp_to_next(progression.level) - progression.xp)
			await frames(240)
		"coast":
			gui.visible = false
			for s in [[Vector2(22, 243), 5.4], [Vector2(7, 141), 18.2], [Vector2(37, 160.5), 22.5]]:
				hour(s[1])
				hero.teleport(world.coast.cell(s[0].x, s[0].y) + Vector3(0, .2, 0), Vector3(0, 0, -1))
				world.camera.glide_to(hero.global_position + Vector3.UP * .6, 0.05)
				await frames(120)
				roll()
				Input.action_press("move_up")
				await frames(130)
				Input.action_release("move_up")
				wind(true)
	print("DONE ", scene)
	quit(0)
