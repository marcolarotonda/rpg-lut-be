CREATE TABLE public.users (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	user_id uuid NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	CONSTRAINT user_id_key UNIQUE (user_id),
	CONSTRAINT user_pk PRIMARY KEY (id)
);

CREATE TABLE public.roles (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	"name" varchar(256) NOT NULL,
	CONSTRAINT roles_pk PRIMARY KEY (id),
	CONSTRAINT roles_unique UNIQUE (name)
);

CREATE TABLE public.user_roles (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	user_id int8 NOT NULL,
	role_id int8 NOT NULL,
	CONSTRAINT user_roles_pk PRIMARY KEY (id),
	CONSTRAINT user_roles_unique UNIQUE (user_id, role_id),
	CONSTRAINT user_roles_roles_fk FOREIGN KEY (role_id) REFERENCES public.roles(id),
	CONSTRAINT user_roles_users_fk FOREIGN KEY (user_id) REFERENCES public.users(id)
);

CREATE TABLE public."characteristics" (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	"name" varchar(32) NOT NULL,
	"order" int4 NOT NULL,
	CONSTRAINT characteristic_id PRIMARY KEY (id),
	CONSTRAINT characteristic_name UNIQUE (name),
	CONSTRAINT characteristics_unique UNIQUE ("order")
);

CREATE TABLE public.races (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	"name" varchar(64) NOT NULL,
	health int4 NOT NULL,
	mana int4 NOT NULL,
	CONSTRAINT race_id PRIMARY KEY (id),
	CONSTRAINT race_name UNIQUE (name)
);

CREATE TABLE public.race_modifiers (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	race_id int8 NOT NULL,
	characteristic_id int8 NOT NULL,
	modifier int4 NOT NULL,
	CONSTRAINT race_modifiers_id PRIMARY KEY (id),
	CONSTRAINT race_modifiers_unique UNIQUE (race_id, characteristic_id),
	CONSTRAINT race_modifiers_characteristic_id_fk FOREIGN KEY (characteristic_id) REFERENCES public."characteristics"(id),
	CONSTRAINT race_modifiers_race_id_fk FOREIGN KEY (race_id) REFERENCES public.races(id)
);

CREATE TABLE public.race_abilities (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	race_id int8 NOT NULL,
	"name" varchar(256) NULL,
	description text NULL,
	CONSTRAINT race_abilities_id PRIMARY KEY (id),
	CONSTRAINT race_abilities_unique UNIQUE (race_id, name),
	CONSTRAINT race_abilities_fk FOREIGN KEY (race_id) REFERENCES public.races(id)
);

CREATE TABLE public.classes (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	"name" varchar(64) NOT NULL,
	health_modifier int4 NOT NULL,
	mana_modifier int4 NOT NULL,
	CONSTRAINT class_id PRIMARY KEY (id),
	CONSTRAINT class_name UNIQUE (name)
);

CREATE TABLE public.class_double_dices (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	class_id int8 NOT NULL,
	characteristic_id int8 NOT NULL,
	CONSTRAINT class_double_dices_pk PRIMARY KEY (id),
	CONSTRAINT class_double_dices_unique UNIQUE (class_id, characteristic_id),
	CONSTRAINT class_double_dices_characteristic_id_fk FOREIGN KEY (characteristic_id) REFERENCES public."characteristics"(id),
	CONSTRAINT class_double_dices_class_id_fk FOREIGN KEY (class_id) REFERENCES public.classes(id)
);

CREATE TABLE public.class_abilities (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	"name" varchar(256) NOT NULL,
	tag varchar(128) NULL,
	description text NOT NULL,
	CONSTRAINT class_abilities_pk PRIMARY KEY (id),
	CONSTRAINT class_abilities_unique UNIQUE (name)
);

CREATE TABLE public.class_class_abilities (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	class_id int8 NOT NULL,
	class_ability_id int8 NOT NULL,
	CONSTRAINT class_class_abilities_pk PRIMARY KEY (id),
	CONSTRAINT class_class_abilities_unique UNIQUE (class_id, class_ability_id),
	CONSTRAINT class_class_abilities_class_ability_id_fk FOREIGN KEY (class_ability_id) REFERENCES public.class_abilities(id),
	CONSTRAINT class_class_abilities_class_id_fk FOREIGN KEY (class_id) REFERENCES public.classes(id)
);


CREATE TABLE public."characters" (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	user_id int8 NOT NULL,
	"name" varchar(256) NOT NULL,
	armor int8 DEFAULT 2 NOT NULL,
	max_health int8 DEFAULT 0 NOT NULL,
	actual_health int8 DEFAULT 0 NOT NULL,
	max_mana int8 DEFAULT 0 NOT NULL,
	actual_mana int8 DEFAULT 0 NOT NULL,
	active bool DEFAULT true NOT NULL,
	created_at timestamp DEFAULT now() NOT NULL,
	updated_at timestamp DEFAULT now() NOT NULL,
	race_id int8 NOT NULL,
	class_id int8 NOT NULL,
	gold int4 DEFAULT 0 NOT NULL,
	exp int4 DEFAULT 0 NOT NULL,
	CONSTRAINT character_pk PRIMARY KEY (id),
	CONSTRAINT user_name UNIQUE (user_id, name),
	CONSTRAINT characters_classes_fk FOREIGN KEY (class_id) REFERENCES public.classes(id),
	CONSTRAINT characters_races_fk FOREIGN KEY (race_id) REFERENCES public.races(id),
	CONSTRAINT characters_users_fk FOREIGN KEY (user_id) REFERENCES public.users(id)
);

CREATE TABLE public.characteristic_values (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	character_id int8 NOT NULL,
	characteristic_id int8 NOT NULL,
	modifier int8 DEFAULT 0 NOT NULL,
	dices int8 DEFAULT 1 NOT NULL,
	merit bool DEFAULT false NOT NULL,
	CONSTRAINT characteristic_values_character_characteristic UNIQUE (character_id, characteristic_id),
	CONSTRAINT characteristic_values_characteristic_id PRIMARY KEY (id),
	CONSTRAINT characteristic_values_dices_check CHECK (dices >= 1),
	CONSTRAINT characteristic_values_character_id_fk FOREIGN KEY (character_id) REFERENCES public."characters"(id) ON DELETE CASCADE,
	CONSTRAINT characteristic_values_characteristic_id_fk FOREIGN KEY (characteristic_id) REFERENCES public."characteristics"(id)
);

CREATE TABLE public.items (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	character_id int8 NOT NULL,
	"name" varchar(256) NOT NULL,
	quantity int4 DEFAULT 1 NOT NULL,
	value int4 NULL,
	description text NULL,
	CONSTRAINT items_pkey PRIMARY KEY (id),
	CONSTRAINT items_unique UNIQUE (character_id, name),
	CONSTRAINT items_characters_fk FOREIGN KEY (character_id) REFERENCES public."characters"(id) ON DELETE CASCADE
);

CREATE TABLE public.character_class_abilities (
	id int8 GENERATED ALWAYS AS IDENTITY NOT NULL,
	character_id int8 NOT NULL,
	class_ability_id int8 NOT NULL,
	CONSTRAINT character_class_abilities_pk PRIMARY KEY (id),
	CONSTRAINT character_class_abilities_unique UNIQUE (character_id, class_ability_id),
	CONSTRAINT character_class_abilities_characters_fk FOREIGN KEY (character_id) REFERENCES public."characters"(id) ON DELETE CASCADE,
	CONSTRAINT character_class_abilities_class_abilities_fk FOREIGN KEY (class_ability_id) REFERENCES public.class_abilities(id)
);

CREATE TABLE public.initiative (
	id int4 GENERATED ALWAYS AS IDENTITY NOT NULL,
	combatant varchar(64) NOT NULL,
	value int4 NOT NULL,
	"order" int4 NOT NULL,
	CONSTRAINT initiative_pk PRIMARY KEY (id)
);
