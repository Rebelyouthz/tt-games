extends SceneTree
## Films HnT with Godot's movie writer: a bot fights with the real input actions.
##   godot --path <hnt> --write-movie out.avi --fixed-fps 60 -s hnt.gd -- --map=dock_street --secs=12 [--x=900] [--boss] [--duo] [--tab=build]
var opt := {}
var held := {}
var tick := 0

func _initialize() -> void: run.call_deferred()

func frames(n: int) -> void:
	for i in n: await physics_frame

## Fast forward: eight times the ticks per film frame, each still 1/60 s, and nothing drawn.
func wind(on: bool) -> void:
	RenderingServer.render_loop_enabled = not on
	Engine.max_physics_steps_per_frame = 32
	Engine.physics_ticks_per_second = 480 if on else 60
	Engine.time_scale = 8.0 if on else 1.0

func dark(n: int) -> void:
	wind(true)
	await frames(n)
	wind(false)

func press(action: String, on: bool) -> void:
	if held.get(action, false) == on: return
	held[action] = on
	if on: Input.action_press(action)
	else: Input.action_release(action)

func profile() -> Node:
	var p := root.get_node("FamilyProfile")
	for k in {"named": true, "intro_done": true, "skip_films": true, "father_name": "The Father", "son_name": "The Son", "gold": 8400, "gems": 130, "rep": 46, "level": 18}:
		p.data[k] = {"named": true, "intro_done": true, "skip_films": true, "father_name": "The Father", "son_name": "The Son", "gold": 8400, "gems": 130, "rep": 46, "level": 18}[k]
	p.data["guides_done"] = load("res://src/ui/guides.gd").STEPS.keys()
	for b in p.data.get("buildings", {}): p.data["buildings"][b] = 3
	return p

func fight(prefix: String, me: Node2D, foes: Array, phase: int) -> void:
	var near: Node2D = null
	for e in foes:
		if is_instance_valid(e) and e.is_visible_in_tree() and absf(e.global_position.x - me.global_position.x) < 900.0 and (near == null or me.global_position.distance_to(e.global_position) < me.global_position.distance_to(near.global_position)): near = e
	var t := tick + phase
	var dx := 200.0 if near == null else near.global_position.x - me.global_position.x
	var reach := 46.0
	press(prefix + "right", dx > reach or (dx > 0 and t % 40 < 3))
	press(prefix + "left", dx < -reach or (dx < 0 and t % 40 < 3))
	# The street has depth: line up before swinging.
	var dy := 0.0 if near == null else near.global_position.y - me.global_position.y
	press(prefix + "down", dy > 12.0 and dy < 160.0)
	press(prefix + "up", dy < -12.0 and dy > -160.0)
	var close := absf(dx) < 78.0 and absf(dy) < 26.0
	var beat := t % 132
	press(prefix + "light", close and beat < 74 and beat % 12 < 3)
	press(prefix + "heavy", close and beat >= 78 and beat < 92)
	press(prefix + "special", beat >= 98 and beat < 101)
	press(prefix + "snap", close and t % 45 < 3)
	press(prefix + "jump", beat >= 108 and beat < 114)
	press(prefix + "dash", absf(dx) > 170.0 and t % 50 < 4)
	press(prefix + "shoot", absf(dx) > 120.0 and t % 60 < 3)

func living() -> Array:
	return get_nodes_in_group("enemies").filter(func(e): return e is Node2D and not (e.get("dead") == true))

## Level-ups stop the game until a card is taken. Take the middle one, after a look at it.
var card_age := 0
func tend(look: int) -> void:
	var picks := root.find_children("*", "CardPick", true, false)
	card_age = card_age + 1 if picks.size() > 0 else 0
	if card_age > look and not picks[0]._done and picks[0]._ready_to_pick: picks[0]._choose(1)

## Keeps the street full: the game's own thugs, walking in from both sides of the first player.
var cast: Array = []
func crowd(act: Node, players: Array, want: int) -> void:
	if players.is_empty(): return
	var at: Vector2 = players[0].global_position
	var near := living().filter(func(e): return absf(e.global_position.x - at.x) < 420.0)
	for i in want - near.size():
		var side := 1.0 if (tick + i) % 3 > 0 else -1.0
		var name: String = cast[(tick + i * 7) % cast.size()]
		var x := at.x + side * (150.0 + 45.0 * i)
		load("res://src/coop/party.gd").spawn_row(act, {"title": name, "hp": 34, "pmin": x - 200.0, "pmax": x + 200.0, "x": x, "y": at.y + randf_range(-26.0, 26.0)}, 1.0)

func shut_card() -> void:
	for c in root.find_children("*", "StageCard", true, false):
		if not c._done: c._close()

func play(players: Array, foes: Array) -> void:
	for p in players:
		if p.get("hp") != null and p.get("max_hp") != null: p.hp = max(p.hp, p.max_hp * 0.5)
	if players.size() > 0: fight("p1_", players[0], foes, 0)
	if players.size() > 1: fight("p2_", players[1], foes, 50)

func run() -> void:
	for a in OS.get_cmdline_user_args():
		var kv := a.trim_prefix("--").split("=")
		opt[kv[0]] = kv[1] if kv.size() > 1 else "1"
	create_timer(600, true, false, true).timeout.connect(func(): quit(2))
	var app := root.get_node("App")
	profile()
	var secs := float(opt.get("secs", "8"))
	if opt.has("tab"):
		RenderingServer.render_loop_enabled = false
		change_scene_to_file("res://scenes/ui/hub.tscn")
		await frames(30)
		RenderingServer.render_loop_enabled = true
		for tab in String(opt.tab).split(","):
			current_scene._show_tab(tab)
			await frames(int(secs * 60))
		quit(0)
		return
	if not opt.has("cards"): Engine.set_meta("probe_no_draw", true)
	app.couch = opt.has("duo")
	app.density_coop = true
	OS.set_environment("PARKOUR_AUTO", "1")
	app.enter_map(String(opt.get("map", "dock_street")))
	await dark(20)
	var act: Node = current_scene
	var players := get_nodes_in_group("players")
	# The rooftop run is a parkour course with its own autopilot: wait out the countdown, then film.
	if act.get("runners") != null:
		wind(true)
		for i in int(opt.get("lead", "420")): await physics_frame
		wind(false)
		print("FILM ", opt)
		await frames(int(secs * 60))
		quit(0)
		return
	if opt.has("x"):
		for p in players: p.global_position.x = float(opt.x) - randf() * 40.0
	if opt.has("boss"):
		await dark(30)
		act._spawn_story_unit(false)
	wind(true)
	# The stage card pauses the game until it is closed; then the street counts down to GO.
	for i in int(opt.get("wait", "150")):
		if i > 40: shut_card()
		await physics_frame
	# Walk on without drawing until a real fight has started around the first player.
	wind(true)
	for i in int(opt.get("seek", "1800")):
		tick += 1
		players = get_nodes_in_group("players")
		if players.is_empty(): break
		var all := living()
		play(players, all)
		tend(20)
		var near := all.filter(func(e): return e.is_visible_in_tree() and absf(e.global_position.x - players[0].global_position.x) < 330.0)
		if near.size() >= int(opt.get("crowd", "2")): break
		await physics_frame
	cast = Array(String(opt.get("cast", "Bag_Snatch,Repo_Goon,Mohawk_Bo,Coping_Imp,Clipboard")).replace("_", " ").split(","))
	if opt.has("fill"):
		crowd(act, players, int(opt.fill))
		for i in 24: await physics_frame
	wind(false)
	print("AT ", Engine.get_frames_drawn(), " ", tick)
	print("FILM ", opt, " players=", players.size(), " foes=", get_nodes_in_group("enemies").size(), " acts=", get_nodes_in_group("act_boss").size())
	card_age = 0
	for i in int(secs * 60):
		tick += 1
		players = get_nodes_in_group("players")
		play(players, living())
		if opt.has("fill") and tick % 50 == 0: crowd(act, players, int(opt.fill))
		tend(100)
		await physics_frame
	quit(0)
