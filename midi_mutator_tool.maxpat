{
	"patcher": {
		"fileversion": 1,
		"appversion": {
			"major": 8,
			"minor": 6,
			"revision": 2,
			"architecture": "x64",
			"modernui": 1
		},
		"classnamespace": "box",
		"rect": [ 100.0, 100.0, 900.0, 560.0 ],
		"openinpresentation": 0,
		"boxes": [
			{
				"box": {
					"id": "obj-100",
					"maxclass": "comment",
					"numinlets": 1,
					"numoutlets": 0,
					"patching_rect": [ 30.0, 10.0, 700.0, 20.0 ],
					"text": "MIDI Mutator v2 (Transformation) — select notes in a clip, then Apply or turn a knob. Only selected notes change."
				}
			},
			{
				"box": {
					"id": "obj-1",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [ "dictionary", "dictionary", "" ],
					"patching_rect": [ 30.0, 330.0, 110.0, 22.0 ],
					"text": "live.miditool.in"
				}
			},
			{
				"box": {
					"id": "obj-2",
					"maxclass": "newobj",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [ "dictionary" ],
					"patching_rect": [ 30.0, 370.0, 70.0, 22.0 ],
					"text": "dict.join"
				}
			},
			{
				"box": {
					"id": "obj-3",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 30.0, 410.0, 130.0, 22.0 ],
					"saved_object_attributes": {
						"filename": "mutator-tool.js",
						"parameter_enable": 0
					},
					"text": "v8 mutator-tool.js"
				}
			},
			{
				"box": {
					"id": "obj-4",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 0,
					"patching_rect": [ 30.0, 450.0, 115.0, 22.0 ],
					"text": "live.miditool.out"
				}
			},
			{
				"box": {
					"id": "obj-11",
					"maxclass": "live.dial",
					"varname": "amount_dial",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 200.0, 60.0, 44.0, 48.0 ],
					"presentation": 1,
					"presentation_rect": [ 4.0, 4.0, 44.0, 48.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 50.0 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Amount",
							"parameter_mmax": 100.0,
							"parameter_mmin": 0.0,
							"parameter_shortname": "Amount",
							"parameter_type": 0,
							"parameter_unitstyle": 5
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-12",
					"maxclass": "live.dial",
					"varname": "drift_dial",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 310.0, 60.0, 44.0, 48.0 ],
					"presentation": 1,
					"presentation_rect": [ 52.0, 4.0, 44.0, 48.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 2 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Pitch Drift",
							"parameter_mmax": 7,
							"parameter_mmin": 1,
							"parameter_shortname": "Drift",
							"parameter_type": 1,
							"parameter_unitstyle": 0
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-13",
					"maxclass": "live.dial",
					"varname": "delete_dial",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 420.0, 60.0, 44.0, 48.0 ],
					"presentation": 1,
					"presentation_rect": [ 100.0, 4.0, 44.0, 48.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 10.0 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Delete",
							"parameter_mmax": 100.0,
							"parameter_mmin": 0.0,
							"parameter_shortname": "Delete",
							"parameter_type": 0,
							"parameter_unitstyle": 5
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-14",
					"maxclass": "live.dial",
					"varname": "add_dial",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 530.0, 60.0, 44.0, 48.0 ],
					"presentation": 1,
					"presentation_rect": [ 4.0, 56.0, 44.0, 48.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 10.0 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Add",
							"parameter_mmax": 100.0,
							"parameter_mmin": 0.0,
							"parameter_shortname": "Add",
							"parameter_type": 0,
							"parameter_unitstyle": 5
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-15",
					"maxclass": "live.dial",
					"varname": "timing_dial",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 640.0, 60.0, 44.0, 48.0 ],
					"presentation": 1,
					"presentation_rect": [ 52.0, 56.0, 44.0, 48.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 0.0 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Timing",
							"parameter_mmax": 100.0,
							"parameter_mmin": 0.0,
							"parameter_shortname": "Timing",
							"parameter_type": 0,
							"parameter_unitstyle": 5
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-102",
					"maxclass": "live.comment",
					"numinlets": 1,
					"numoutlets": 0,
					"patching_rect": [ 750.0, 40.0, 44.0, 18.0 ],
					"presentation": 1,
					"presentation_rect": [ 100.0, 58.0, 44.0, 18.0 ],
					"text": "Seed"
				}
			},
			{
				"box": {
					"id": "obj-17",
					"maxclass": "live.numbox",
					"varname": "seed_num",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "", "float" ],
					"parameter_enable": 1,
					"patching_rect": [ 750.0, 130.0, 48.0, 15.0 ],
					"presentation": 1,
					"presentation_rect": [ 100.0, 78.0, 44.0, 15.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_initial": [ 0 ],
							"parameter_initial_enable": 1,
							"parameter_longname": "Seed",
							"parameter_mmax": 99999,
							"parameter_mmin": 0,
							"parameter_shortname": "Seed",
							"parameter_type": 1,
							"parameter_unitstyle": 0
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-30",
					"maxclass": "live.button",
					"varname": "reroll_button",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "bang" ],
					"parameter_enable": 1,
					"patching_rect": [ 750.0, 60.0, 20.0, 20.0 ],
					"presentation": 1,
					"presentation_rect": [ 8.0, 110.0, 20.0, 20.0 ],
					"saved_attribute_attributes": {
						"valueof": {
							"parameter_longname": "Re-roll",
							"parameter_shortname": "Re-roll"
						}
					}
				}
			},
			{
				"box": {
					"id": "obj-103",
					"maxclass": "live.comment",
					"numinlets": 1,
					"numoutlets": 0,
					"patching_rect": [ 775.0, 62.0, 60.0, 18.0 ],
					"presentation": 1,
					"presentation_rect": [ 32.0, 111.0, 60.0, 18.0 ],
					"text": "Re-roll"
				}
			},
			{
				"box": {
					"id": "obj-31",
					"maxclass": "newobj",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [ "int" ],
					"patching_rect": [ 750.0, 90.0, 80.0, 22.0 ],
					"text": "random 99999"
				}
			},
			{
				"box": {
					"id": "obj-32",
					"maxclass": "newobj",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [ "int" ],
					"patching_rect": [ 750.0, 110.0, 30.0, 22.0 ],
					"text": "+ 1"
				}
			},
			{
				"box": {
					"id": "obj-41",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "float" ],
					"patching_rect": [ 200.0, 130.0, 40.0, 22.0 ],
					"text": "t b f"
				}
			},
			{
				"box": {
					"id": "obj-42",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "float" ],
					"patching_rect": [ 310.0, 130.0, 40.0, 22.0 ],
					"text": "t b f"
				}
			},
			{
				"box": {
					"id": "obj-43",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "float" ],
					"patching_rect": [ 420.0, 130.0, 40.0, 22.0 ],
					"text": "t b f"
				}
			},
			{
				"box": {
					"id": "obj-44",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "float" ],
					"patching_rect": [ 530.0, 130.0, 40.0, 22.0 ],
					"text": "t b f"
				}
			},
			{
				"box": {
					"id": "obj-45",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "float" ],
					"patching_rect": [ 640.0, 130.0, 40.0, 22.0 ],
					"text": "t b f"
				}
			},
			{
				"box": {
					"id": "obj-46",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [ "bang", "int" ],
					"patching_rect": [ 750.0, 160.0, 40.0, 22.0 ],
					"text": "t b i"
				}
			},
			{
				"box": {
					"id": "obj-21",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 220.0, 200.0, 100.0, 22.0 ],
					"text": "prepend amount"
				}
			},
			{
				"box": {
					"id": "obj-22",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 330.0, 200.0, 85.0, 22.0 ],
					"text": "prepend drift"
				}
			},
			{
				"box": {
					"id": "obj-23",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 440.0, 200.0, 100.0, 22.0 ],
					"text": "prepend delprob"
				}
			},
			{
				"box": {
					"id": "obj-24",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 550.0, 200.0, 100.0, 22.0 ],
					"text": "prepend addprob"
				}
			},
			{
				"box": {
					"id": "obj-25",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 660.0, 200.0, 95.0, 22.0 ],
					"text": "prepend timing"
				}
			},
			{
				"box": {
					"id": "obj-26",
					"maxclass": "newobj",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [ "" ],
					"patching_rect": [ 770.0, 200.0, 90.0, 22.0 ],
					"text": "prepend seed"
				}
			}
		],
		"lines": [
			{ "patchline": { "source": [ "obj-1", 0 ], "destination": [ "obj-2", 0 ] } },
			{ "patchline": { "source": [ "obj-1", 1 ], "destination": [ "obj-2", 1 ] } },
			{ "patchline": { "source": [ "obj-2", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-3", 0 ], "destination": [ "obj-4", 0 ] } },

			{ "patchline": { "source": [ "obj-11", 0 ], "destination": [ "obj-41", 0 ] } },
			{ "patchline": { "source": [ "obj-41", 1 ], "destination": [ "obj-21", 0 ] } },
			{ "patchline": { "source": [ "obj-21", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-41", 0 ], "destination": [ "obj-1", 0 ] } },

			{ "patchline": { "source": [ "obj-12", 0 ], "destination": [ "obj-42", 0 ] } },
			{ "patchline": { "source": [ "obj-42", 1 ], "destination": [ "obj-22", 0 ] } },
			{ "patchline": { "source": [ "obj-22", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-42", 0 ], "destination": [ "obj-1", 0 ] } },

			{ "patchline": { "source": [ "obj-13", 0 ], "destination": [ "obj-43", 0 ] } },
			{ "patchline": { "source": [ "obj-43", 1 ], "destination": [ "obj-23", 0 ] } },
			{ "patchline": { "source": [ "obj-23", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-43", 0 ], "destination": [ "obj-1", 0 ] } },

			{ "patchline": { "source": [ "obj-14", 0 ], "destination": [ "obj-44", 0 ] } },
			{ "patchline": { "source": [ "obj-44", 1 ], "destination": [ "obj-24", 0 ] } },
			{ "patchline": { "source": [ "obj-24", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-44", 0 ], "destination": [ "obj-1", 0 ] } },

			{ "patchline": { "source": [ "obj-15", 0 ], "destination": [ "obj-45", 0 ] } },
			{ "patchline": { "source": [ "obj-45", 1 ], "destination": [ "obj-25", 0 ] } },
			{ "patchline": { "source": [ "obj-25", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-45", 0 ], "destination": [ "obj-1", 0 ] } },

			{ "patchline": { "source": [ "obj-30", 0 ], "destination": [ "obj-31", 0 ] } },
			{ "patchline": { "source": [ "obj-31", 0 ], "destination": [ "obj-32", 0 ] } },
			{ "patchline": { "source": [ "obj-32", 0 ], "destination": [ "obj-17", 0 ] } },
			{ "patchline": { "source": [ "obj-17", 0 ], "destination": [ "obj-46", 0 ] } },
			{ "patchline": { "source": [ "obj-46", 1 ], "destination": [ "obj-26", 0 ] } },
			{ "patchline": { "source": [ "obj-26", 0 ], "destination": [ "obj-3", 0 ] } },
			{ "patchline": { "source": [ "obj-46", 0 ], "destination": [ "obj-1", 0 ] } }
		]
	}
}
