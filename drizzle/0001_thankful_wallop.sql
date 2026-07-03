CREATE TABLE `alunos` (
	`id` int NOT NULL,
	`nome` varchar(255) NOT NULL,
	`curso` varchar(255) NOT NULL,
	`periodo` int NOT NULL,
	`disciplinas_cursadas` text,
	`areas_interesse` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `alunos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `interacoes` (
	`id` int NOT NULL,
	`id_aluno` int NOT NULL,
	`id_material` int NOT NULL,
	`tipo_interacao` varchar(50) NOT NULL,
	`avaliacao` int,
	`duracao_minutos` int,
	`data` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `interacoes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `materiais` (
	`id` int NOT NULL,
	`titulo` varchar(500) NOT NULL,
	`tipo` varchar(50) NOT NULL,
	`area` varchar(100) NOT NULL,
	`nivel` varchar(50) NOT NULL,
	`descricao` text,
	`autor` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `materiais_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `metricas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelo` varchar(50) NOT NULL,
	`precisao` text,
	`recall` text,
	`f1_score` text,
	`data_calculo` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `metricas_id` PRIMARY KEY(`id`)
);
