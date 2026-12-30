extends Node
## Retratos de Ogg para la página:  --piloto=retrato_ogg --aldea --en=<carpeta>
var valle
var c := Camera3D.new()
func seg(s: float) -> void: await get_tree().create_timer(s).timeout
func _process(_d: float) -> void:
	for x in valle.find_children("*", "CanvasLayer", true, false): x.visible = false
func _ready() -> void:
	var en := "."
	for a in OS.get_cmdline_user_args(): if a.begins_with("--en="): en = a.get_slice("=", 1)
	var j: Jugador = valle.jug
	valle.clima.corre = false; valle.clima.fijar("despejado", 11.0, 0.0); valle.guion = null
	add_child(c); c.make_current(); valle.clima.sigue = c
	j.cosas["canasta"] = 0; j.velocity = Vector3.ZERO; j.orden = Vector3.ZERO
	var x := -13.6; var z := 47.6
	j.global_position = Vector3(x, valle.altura(x, z) + 0.05, z); j.rumbo = 0.0; j.rotation.y = 0.0
	await seg(1.0); j.fig.empunar("manos"); j.fig.poner([]); await seg(1.5)
	if j.fig.canasta: j.fig.canasta.visible = false
	var i := 0
	for m in [[0.0, 1.9, 0.72, 34.0], [0.6, 1.9, 0.72, 34.0], [0.0, 2.9, 0.55, 36.0], [1.57, 2.0, 0.72, 34.0]]:
		var p := j.global_position; c.fov = m[3]
		c.global_position = p + Vector3(sin(j.rumbo + m[0]), 0, cos(j.rumbo + m[0])) * m[1] + Vector3.UP * (m[2] + 0.12)
		c.look_at(p + Vector3.UP * m[2]); await seg(0.3); await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(en + "/ogg_%d.png" % i); i += 1
	get_tree().quit()
