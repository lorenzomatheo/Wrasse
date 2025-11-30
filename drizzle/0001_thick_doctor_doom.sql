CREATE TABLE `cleaning_recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`recommendedDate` timestamp NOT NULL,
	`foulingTrend` text,
	`oceanographicConditions` text,
	`torqueAnalysis` text,
	`estimatedFuelSavings` decimal(10,2),
	`estimatedCO2Reduction` decimal(10,4),
	`efficiencyRecoveryEstimate` decimal(5,2),
	`justification` text,
	`priority` enum('low','medium','high','critical') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `cleaning_recommendations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cleaning_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`foulingIndexBefore` int NOT NULL,
	`foulingIndexAfter` int NOT NULL,
	`efficiencyRecovery` decimal(5,2) NOT NULL,
	`fuelSavings` decimal(10,2) NOT NULL,
	`co2Reduction` decimal(10,4) NOT NULL,
	`cleaningDate` timestamp NOT NULL,
	`location` varchar(255),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cleaning_records_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fouling_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`foulingIndex` int NOT NULL,
	`efficiencyLoss` decimal(5,2) NOT NULL,
	`extraFuelConsumption` decimal(10,2) NOT NULL,
	`extraCO2Emissions` decimal(10,4) NOT NULL,
	`category` enum('clean','moderate','critical') NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fouling_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `operational_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`eventType` enum('anchoring','low_speed','maintenance','cleaning','port_call','other') NOT NULL,
	`description` text,
	`duration` int,
	`timestamp` timestamp NOT NULL,
	CONSTRAINT `operational_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `route_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`latitude` decimal(10,6) NOT NULL,
	`longitude` decimal(10,6) NOT NULL,
	`speed` decimal(5,2),
	`timestamp` timestamp NOT NULL,
	CONSTRAINT `route_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sensor_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`axisVibration` decimal(5,2),
	`vibrationStatus` enum('ok','warning','critical') NOT NULL,
	`excessTorque` decimal(5,2),
	`mcpAnomalyStatus` enum('ok','warning','critical') NOT NULL,
	`foulingCorrelation` enum('low','moderate','high') NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sensor_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ship_positions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`shipId` int NOT NULL,
	`latitude` decimal(10,6) NOT NULL,
	`longitude` decimal(10,6) NOT NULL,
	`speed` decimal(5,2),
	`heading` int,
	`course` int,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ship_positions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mmsi` varchar(20) NOT NULL,
	`name` varchar(255) NOT NULL,
	`country` varchar(100) NOT NULL,
	`state` varchar(100),
	`city` varchar(100),
	`shipType` varchar(100),
	`length` int,
	`beam` int,
	`draft` int,
	`deadweight` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ships_id` PRIMARY KEY(`id`),
	CONSTRAINT `ships_mmsi_unique` UNIQUE(`mmsi`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','operation','maintenance','management') NOT NULL DEFAULT 'user';