-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: fellahlink
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.6

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `fellahlink`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `fellahlink` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `fellahlink`;

--
-- Table structure for table `api_tokens`
--

DROP TABLE IF EXISTS `api_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `api_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `api_tokens_token_unique` (`token`),
  KEY `api_tokens_user_id_foreign` (`user_id`),
  CONSTRAINT `api_tokens_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `api_tokens`
--

LOCK TABLES `api_tokens` WRITE;
/*!40000 ALTER TABLE `api_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `api_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `articles_vendables`
--

DROP TABLE IF EXISTS `articles_vendables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `articles_vendables` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `agriculteur_id` bigint unsigned NOT NULL,
  `categorie_id` bigint unsigned DEFAULT NULL,
  `type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PRODUIT',
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `prix_unitaire` decimal(10,3) NOT NULL DEFAULT '0.000',
  `unite` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock_disponible` decimal(10,2) NOT NULL DEFAULT '0.00',
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `est_actif` tinyint(1) NOT NULL DEFAULT '1',
  `masque_par_admin` tinyint(1) NOT NULL DEFAULT '0',
  `motif_moderation` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_publication` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `origine_region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `est_perissable` tinyint(1) NOT NULL DEFAULT '0',
  `saison` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_debut_disponibilite` date DEFAULT NULL,
  `date_fin_disponibilite` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `articles_vendables_categorie_id_foreign` (`categorie_id`),
  KEY `articles_vendables_est_actif_type_index` (`est_actif`,`type`),
  KEY `articles_vendables_agriculteur_id_est_actif_index` (`agriculteur_id`,`est_actif`),
  KEY `articles_vendables_origine_region_index` (`origine_region`),
  CONSTRAINT `articles_vendables_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `articles_vendables_categorie_id_foreign` FOREIGN KEY (`categorie_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `articles_vendables`
--

LOCK TABLES `articles_vendables` WRITE;
/*!40000 ALTER TABLE `articles_vendables` DISABLE KEYS */;
INSERT INTO `articles_vendables` VALUES (1,3,1,'PRODUIT','Huile d\'olive extra vierge Chemlali (1L)','Première pression à froid, récolte d\'automne à Agareb.',22.000,'litre',120.00,NULL,1,0,NULL,'2026-12-20 22:44:54','Sfax',0,NULL,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,3,2,'PRODUIT','Tomates de plein champ','Tomates fraîches cueillies le matin.',3.500,'kg',80.00,NULL,1,0,NULL,'2026-12-20 22:44:54','Sfax',1,NULL,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,3,NULL,'PANIER_SAISONNIER','Panier Terroir Sfaxien','1L d\'huile d\'olive Chemlali + 3kg de tomates fraîches.',40.000,'panier',25.00,NULL,1,0,NULL,'2026-12-20 22:44:54',NULL,0,'Automne','2026-12-20','2027-02-03','2026-12-20 22:44:54','2026-12-20 22:44:54'),(4,4,3,'PRODUIT','Oranges Maltaises du Cap Bon','Oranges juteuses cueillies à maturité.',4.200,'kg',150.00,NULL,1,0,NULL,'2026-12-20 22:44:54','Nabeul',1,NULL,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `articles_vendables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_nom_unique` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Huile d\'olive','Huiles d\'olive vierges et extra','2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,'Légumes','Légumes frais de saison','2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,'Fruits & Agrumes','Fruits et agrumes locaux','2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `commandes`
--

DROP TABLE IF EXISTS `commandes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `commandes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `numero_commande` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `client_id` bigint unsigned NOT NULL,
  `agriculteur_id` bigint unsigned NOT NULL,
  `zone_livraison_id` bigint unsigned DEFAULT NULL,
  `date_commande` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EN_ATTENTE',
  `mode_recuperation` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'LIVRAISON',
  `sous_total_produits` decimal(10,3) NOT NULL DEFAULT '0.000',
  `taux_commission` decimal(5,4) NOT NULL DEFAULT '0.0600',
  `montant_commission` decimal(10,3) NOT NULL DEFAULT '0.000',
  `montant_net_agriculteur` decimal(10,3) NOT NULL DEFAULT '0.000',
  `frais_livraison` decimal(10,3) NOT NULL DEFAULT '0.000',
  `cout_livraison` decimal(10,3) NOT NULL DEFAULT '0.000',
  `montant_total` decimal(10,3) NOT NULL DEFAULT '0.000',
  `contribution_plateforme` decimal(10,3) NOT NULL DEFAULT '0.000',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `commandes_numero_commande_unique` (`numero_commande`),
  KEY `commandes_zone_livraison_id_foreign` (`zone_livraison_id`),
  KEY `commandes_client_id_date_commande_index` (`client_id`,`date_commande`),
  KEY `commandes_agriculteur_id_statut_index` (`agriculteur_id`,`statut`),
  CONSTRAINT `commandes_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `commandes_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `commandes_zone_livraison_id_foreign` FOREIGN KEY (`zone_livraison_id`) REFERENCES `zones_livraison` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commandes`
--

LOCK TABLES `commandes` WRITE;
/*!40000 ALTER TABLE `commandes` DISABLE KEYS */;
INSERT INTO `commandes` VALUES (1,'FL-HIST-0001',2,4,3,'2026-10-25 17:54:00','LIVREE','LIVRAISON',33.600,0.0600,2.016,31.584,5.000,4.000,38.600,3.016,'2026-10-25 17:54:00','2026-10-25 17:54:00'),(2,'FL-HIST-0002',2,3,1,'2026-10-26 17:40:00','LIVREE','LIVRAISON',43.000,0.0600,2.580,40.420,5.000,4.000,48.000,3.580,'2026-10-26 17:40:00','2026-10-26 17:40:00'),(3,'FL-HIST-0003',2,3,1,'2026-10-28 19:48:00','LIVREE','LIVRAISON',39.500,0.0600,2.370,37.130,5.000,4.000,44.500,3.370,'2026-10-28 19:48:00','2026-10-28 19:48:00'),(4,'FL-HIST-0004',2,4,NULL,'2026-10-28 19:48:00','LIVREE','RETRAIT',25.200,0.0600,1.512,23.688,0.000,0.000,25.200,1.512,'2026-10-28 19:48:00','2026-10-28 19:48:00'),(5,'FL-HIST-0005',2,4,3,'2026-10-29 08:18:00','LIVREE','LIVRAISON',25.200,0.0600,1.512,23.688,5.000,4.000,30.200,2.512,'2026-10-29 08:18:00','2026-10-29 08:18:00'),(6,'FL-HIST-0006',2,3,1,'2026-10-30 12:17:00','LIVREE','LIVRAISON',97.500,0.0600,5.850,91.650,5.000,4.000,102.500,6.850,'2026-10-30 12:17:00','2026-10-30 12:17:00'),(7,'FL-HIST-0007',2,4,3,'2026-10-30 12:17:00','LIVREE','LIVRAISON',42.000,0.0600,2.520,39.480,5.000,4.000,47.000,3.520,'2026-10-30 12:17:00','2026-10-30 12:17:00'),(8,'FL-HIST-0008',2,3,1,'2026-11-01 18:09:00','LIVREE','LIVRAISON',101.000,0.0600,6.060,94.940,5.000,4.000,106.000,7.060,'2026-11-01 18:09:00','2026-11-01 18:09:00'),(9,'FL-HIST-0009',2,4,NULL,'2026-11-01 18:09:00','LIVREE','RETRAIT',42.000,0.0600,2.520,39.480,0.000,0.000,42.000,2.520,'2026-11-01 18:09:00','2026-11-01 18:09:00'),(10,'FL-HIST-0010',2,3,1,'2026-11-02 13:57:00','LIVREE','LIVRAISON',65.000,0.0600,3.900,61.100,5.000,4.000,70.000,4.900,'2026-11-02 13:57:00','2026-11-02 13:57:00'),(11,'FL-HIST-0011',2,3,1,'2026-11-03 16:31:00','LIVREE','LIVRAISON',43.000,0.0600,2.580,40.420,5.000,4.000,48.000,3.580,'2026-11-03 16:31:00','2026-11-03 16:31:00'),(12,'FL-HIST-0012',2,3,NULL,'2026-11-04 13:37:00','LIVREE','RETRAIT',46.500,0.0600,2.790,43.710,0.000,0.000,46.500,2.790,'2026-11-04 13:37:00','2026-11-04 13:37:00'),(13,'FL-HIST-0013',2,4,3,'2026-11-04 13:37:00','LIVREE','LIVRAISON',25.200,0.0600,1.512,23.688,5.000,4.000,30.200,2.512,'2026-11-04 13:37:00','2026-11-04 13:37:00'),(14,'FL-HIST-0014',2,3,1,'2026-11-05 08:51:00','LIVREE','LIVRAISON',61.500,0.0600,3.690,57.810,5.000,4.000,66.500,4.690,'2026-11-05 08:51:00','2026-11-05 08:51:00'),(15,'FL-HIST-0015',2,4,NULL,'2026-11-05 08:51:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-11-05 08:51:00','2026-11-05 08:51:00'),(16,'FL-HIST-0016',2,4,NULL,'2026-11-06 12:56:00','LIVREE','RETRAIT',46.200,0.0600,2.772,43.428,0.000,0.000,46.200,2.772,'2026-11-06 12:56:00','2026-11-06 12:56:00'),(17,'FL-HIST-0017',2,3,1,'2026-11-07 12:34:00','LIVREE','LIVRAISON',97.500,0.0600,5.850,91.650,5.000,4.000,102.500,6.850,'2026-11-07 12:34:00','2026-11-07 12:34:00'),(18,'FL-HIST-0018',2,3,NULL,'2026-11-08 12:55:00','LIVREE','RETRAIT',123.000,0.0600,7.380,115.620,0.000,0.000,123.000,7.380,'2026-11-08 12:55:00','2026-11-08 12:55:00'),(19,'FL-HIST-0019',2,4,3,'2026-11-08 12:55:00','LIVREE','LIVRAISON',37.800,0.0600,2.268,35.532,5.000,4.000,42.800,3.268,'2026-11-08 12:55:00','2026-11-08 12:55:00'),(20,'FL-HIST-0020',2,3,1,'2026-11-09 13:17:00','LIVREE','LIVRAISON',61.500,0.0600,3.690,57.810,5.000,4.000,66.500,4.690,'2026-11-09 13:17:00','2026-11-09 13:17:00'),(21,'FL-HIST-0021',2,4,3,'2026-11-09 13:17:00','LIVREE','LIVRAISON',16.800,0.0600,1.008,15.792,5.000,4.000,21.800,2.008,'2026-11-09 13:17:00','2026-11-09 13:17:00'),(22,'FL-HIST-0022',2,3,1,'2026-11-10 16:43:00','LIVREE','LIVRAISON',61.500,0.0600,3.690,57.810,5.000,4.000,66.500,4.690,'2026-11-10 16:43:00','2026-11-10 16:43:00'),(23,'FL-HIST-0023',2,4,3,'2026-11-10 16:43:00','LIVREE','LIVRAISON',29.400,0.0600,1.764,27.636,5.000,4.000,34.400,2.764,'2026-11-10 16:43:00','2026-11-10 16:43:00'),(24,'FL-HIST-0024',2,4,3,'2026-11-11 17:30:00','LIVREE','LIVRAISON',21.000,0.0600,1.260,19.740,5.000,4.000,26.000,2.260,'2026-11-11 17:30:00','2026-11-11 17:30:00'),(25,'FL-HIST-0025',2,3,NULL,'2026-11-12 12:55:00','LIVREE','RETRAIT',61.500,0.0600,3.690,57.810,0.000,0.000,61.500,3.690,'2026-11-12 12:55:00','2026-11-12 12:55:00'),(26,'FL-HIST-0026',2,4,NULL,'2026-11-12 12:55:00','LIVREE','RETRAIT',25.200,0.0600,1.512,23.688,0.000,0.000,25.200,1.512,'2026-11-12 12:55:00','2026-11-12 12:55:00'),(27,'FL-HIST-0027',2,4,NULL,'2026-11-13 08:54:00','LIVREE','RETRAIT',46.200,0.0600,2.772,43.428,0.000,0.000,46.200,2.772,'2026-11-13 08:54:00','2026-11-13 08:54:00'),(28,'FL-HIST-0028',2,4,NULL,'2026-11-14 08:44:00','LIVREE','RETRAIT',50.400,0.0600,3.024,47.376,0.000,0.000,50.400,3.024,'2026-11-14 08:44:00','2026-11-14 08:44:00'),(29,'FL-HIST-0029',2,3,1,'2026-11-15 14:31:00','LIVREE','LIVRAISON',108.000,0.0600,6.480,101.520,5.000,4.000,113.000,7.480,'2026-11-15 14:31:00','2026-11-15 14:31:00'),(30,'FL-HIST-0030',2,4,3,'2026-11-15 14:31:00','LIVREE','LIVRAISON',37.800,0.0600,2.268,35.532,5.000,4.000,42.800,3.268,'2026-11-15 14:31:00','2026-11-15 14:31:00'),(31,'FL-HIST-0031',2,3,NULL,'2026-11-16 08:38:00','LIVREE','RETRAIT',68.500,0.0600,4.110,64.390,0.000,0.000,68.500,4.110,'2026-11-16 08:38:00','2026-11-16 08:38:00'),(32,'FL-HIST-0032',2,4,3,'2026-11-16 08:38:00','LIVREE','LIVRAISON',25.200,0.0600,1.512,23.688,5.000,4.000,30.200,2.512,'2026-11-16 08:38:00','2026-11-16 08:38:00'),(33,'FL-HIST-0033',2,4,3,'2026-11-17 14:05:00','LIVREE','LIVRAISON',33.600,0.0600,2.016,31.584,5.000,4.000,38.600,3.016,'2026-11-17 14:05:00','2026-11-17 14:05:00'),(34,'FL-HIST-0034',2,4,3,'2026-11-18 12:52:00','LIVREE','LIVRAISON',16.800,0.0600,1.008,15.792,5.000,4.000,21.800,2.008,'2026-11-18 12:52:00','2026-11-18 12:52:00'),(35,'FL-HIST-0035',2,3,NULL,'2026-11-19 11:52:00','LIVREE','RETRAIT',68.500,0.0600,4.110,64.390,0.000,0.000,68.500,4.110,'2026-11-19 11:52:00','2026-11-19 11:52:00'),(36,'FL-HIST-0036',2,4,NULL,'2026-11-19 11:52:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-11-19 11:52:00','2026-11-19 11:52:00'),(37,'FL-HIST-0037',2,3,NULL,'2026-11-20 08:20:00','LIVREE','RETRAIT',97.500,0.0600,5.850,91.650,0.000,0.000,97.500,5.850,'2026-11-20 08:20:00','2026-11-20 08:20:00'),(38,'FL-HIST-0038',2,4,3,'2026-11-20 08:20:00','LIVREE','LIVRAISON',37.800,0.0600,2.268,35.532,5.000,4.000,42.800,3.268,'2026-11-20 08:20:00','2026-11-20 08:20:00'),(39,'FL-HIST-0039',2,3,1,'2026-11-21 17:14:00','LIVREE','LIVRAISON',123.000,0.0600,7.380,115.620,5.000,4.000,128.000,8.380,'2026-11-21 17:14:00','2026-11-21 17:14:00'),(40,'FL-HIST-0040',2,4,3,'2026-11-21 17:14:00','LIVREE','LIVRAISON',46.200,0.0600,2.772,43.428,5.000,4.000,51.200,3.772,'2026-11-21 17:14:00','2026-11-21 17:14:00'),(41,'FL-HIST-0041',2,3,1,'2026-11-22 15:00:00','LIVREE','LIVRAISON',97.500,0.0600,5.850,91.650,5.000,4.000,102.500,6.850,'2026-11-22 15:00:00','2026-11-22 15:00:00'),(42,'FL-HIST-0042',2,4,NULL,'2026-11-22 15:00:00','LIVREE','RETRAIT',33.600,0.0600,2.016,31.584,0.000,0.000,33.600,2.016,'2026-11-22 15:00:00','2026-11-22 15:00:00'),(43,'FL-HIST-0043',2,4,NULL,'2026-11-23 12:47:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-11-23 12:47:00','2026-11-23 12:47:00'),(44,'FL-HIST-0044',2,3,1,'2026-11-24 11:50:00','LIVREE','LIVRAISON',68.500,0.0600,4.110,64.390,5.000,4.000,73.500,5.110,'2026-11-24 11:50:00','2026-11-24 11:50:00'),(45,'FL-HIST-0045',2,3,NULL,'2026-11-26 15:22:00','LIVREE','RETRAIT',61.500,0.0600,3.690,57.810,0.000,0.000,61.500,3.690,'2026-11-26 15:22:00','2026-11-26 15:22:00'),(46,'FL-HIST-0046',2,4,NULL,'2026-11-26 15:22:00','LIVREE','RETRAIT',21.000,0.0600,1.260,19.740,0.000,0.000,21.000,1.260,'2026-11-26 15:22:00','2026-11-26 15:22:00'),(47,'FL-HIST-0047',2,4,3,'2026-11-27 14:08:00','LIVREE','LIVRAISON',37.800,0.0600,2.268,35.532,5.000,4.000,42.800,3.268,'2026-11-27 14:08:00','2026-11-27 14:08:00'),(48,'FL-HIST-0048',2,3,1,'2026-11-28 11:50:00','LIVREE','LIVRAISON',133.500,0.0600,8.010,125.490,5.000,4.000,138.500,9.010,'2026-11-28 11:50:00','2026-11-28 11:50:00'),(49,'FL-HIST-0049',2,4,NULL,'2026-11-28 11:50:00','LIVREE','RETRAIT',33.600,0.0600,2.016,31.584,0.000,0.000,33.600,2.016,'2026-11-28 11:50:00','2026-11-28 11:50:00'),(50,'FL-HIST-0050',2,3,NULL,'2026-11-29 15:14:00','LIVREE','RETRAIT',104.500,0.0600,6.270,98.230,0.000,0.000,104.500,6.270,'2026-11-29 15:14:00','2026-11-29 15:14:00'),(51,'FL-HIST-0051',2,3,NULL,'2026-11-30 19:16:00','LIVREE','RETRAIT',68.500,0.0600,4.110,64.390,0.000,0.000,68.500,4.110,'2026-11-30 19:16:00','2026-11-30 19:16:00'),(52,'FL-HIST-0052',2,4,3,'2026-11-30 19:16:00','LIVREE','LIVRAISON',21.000,0.0600,1.260,19.740,5.000,4.000,26.000,2.260,'2026-11-30 19:16:00','2026-11-30 19:16:00'),(53,'FL-HIST-0053',2,3,1,'2026-12-01 19:36:00','LIVREE','LIVRAISON',68.500,0.0600,4.110,64.390,5.000,4.000,73.500,5.110,'2026-12-01 19:36:00','2026-12-01 19:36:00'),(54,'FL-HIST-0054',2,4,3,'2026-12-01 19:36:00','LIVREE','LIVRAISON',21.000,0.0600,1.260,19.740,5.000,4.000,26.000,2.260,'2026-12-01 19:36:00','2026-12-01 19:36:00'),(55,'FL-HIST-0055',2,3,1,'2026-12-02 14:26:00','LIVREE','LIVRAISON',94.000,0.0600,5.640,88.360,5.000,4.000,99.000,6.640,'2026-12-02 14:26:00','2026-12-02 14:26:00'),(56,'FL-HIST-0056',2,4,NULL,'2026-12-02 14:26:00','LIVREE','RETRAIT',21.000,0.0600,1.260,19.740,0.000,0.000,21.000,1.260,'2026-12-02 14:26:00','2026-12-02 14:26:00'),(57,'FL-HIST-0057',2,3,1,'2026-12-03 14:42:00','LIVREE','LIVRAISON',97.500,0.0600,5.850,91.650,5.000,4.000,102.500,6.850,'2026-12-03 14:42:00','2026-12-03 14:42:00'),(58,'FL-HIST-0058',2,3,1,'2026-12-04 09:13:00','LIVREE','LIVRAISON',137.000,0.0600,8.220,128.780,5.000,4.000,142.000,9.220,'2026-12-04 09:13:00','2026-12-04 09:13:00'),(59,'FL-HIST-0059',2,4,3,'2026-12-04 09:13:00','LIVREE','LIVRAISON',54.600,0.0600,3.276,51.324,5.000,4.000,59.600,4.276,'2026-12-04 09:13:00','2026-12-04 09:13:00'),(60,'FL-HIST-0060',2,3,1,'2026-12-05 19:21:00','LIVREE','LIVRAISON',118.500,0.0600,7.110,111.390,5.000,4.000,123.500,8.110,'2026-12-05 19:21:00','2026-12-05 19:21:00'),(61,'FL-HIST-0061',2,3,1,'2026-12-07 10:09:00','LIVREE','LIVRAISON',72.000,0.0600,4.320,67.680,5.000,4.000,77.000,5.320,'2026-12-07 10:09:00','2026-12-07 10:09:00'),(62,'FL-HIST-0062',2,4,3,'2026-12-07 10:09:00','LIVREE','LIVRAISON',29.400,0.0600,1.764,27.636,5.000,4.000,34.400,2.764,'2026-12-07 10:09:00','2026-12-07 10:09:00'),(63,'FL-HIST-0063',2,3,NULL,'2026-12-08 13:50:00','LIVREE','RETRAIT',94.000,0.0600,5.640,88.360,0.000,0.000,94.000,5.640,'2026-12-08 13:50:00','2026-12-08 13:50:00'),(64,'FL-HIST-0064',2,4,NULL,'2026-12-08 13:50:00','LIVREE','RETRAIT',25.200,0.0600,1.512,23.688,0.000,0.000,25.200,1.512,'2026-12-08 13:50:00','2026-12-08 13:50:00'),(65,'FL-HIST-0065',2,4,NULL,'2026-12-09 08:45:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-12-09 08:45:00','2026-12-09 08:45:00'),(66,'FL-HIST-0066',2,3,1,'2026-12-10 08:46:00','LIVREE','LIVRAISON',65.000,0.0600,3.900,61.100,5.000,4.000,70.000,4.900,'2026-12-10 08:46:00','2026-12-10 08:46:00'),(67,'FL-HIST-0067',2,4,3,'2026-12-10 08:46:00','LIVREE','LIVRAISON',25.200,0.0600,1.512,23.688,5.000,4.000,30.200,2.512,'2026-12-10 08:46:00','2026-12-10 08:46:00'),(68,'FL-HIST-0068',2,3,1,'2026-12-11 17:20:00','LIVREE','LIVRAISON',162.500,0.0600,9.750,152.750,5.000,4.000,167.500,10.750,'2026-12-11 17:20:00','2026-12-11 17:20:00'),(69,'FL-HIST-0069',2,3,NULL,'2026-12-12 10:03:00','LIVREE','RETRAIT',97.500,0.0600,5.850,91.650,0.000,0.000,97.500,5.850,'2026-12-12 10:03:00','2026-12-12 10:03:00'),(70,'FL-HIST-0070',2,4,3,'2026-12-12 10:03:00','LIVREE','LIVRAISON',46.200,0.0600,2.772,43.428,5.000,4.000,51.200,3.772,'2026-12-12 10:03:00','2026-12-12 10:03:00'),(71,'FL-HIST-0071',2,3,NULL,'2026-12-13 12:12:00','LIVREE','RETRAIT',108.000,0.0600,6.480,101.520,0.000,0.000,108.000,6.480,'2026-12-13 12:12:00','2026-12-13 12:12:00'),(72,'FL-HIST-0072',2,4,3,'2026-12-13 12:12:00','LIVREE','LIVRAISON',58.800,0.0600,3.528,55.272,5.000,4.000,63.800,4.528,'2026-12-13 12:12:00','2026-12-13 12:12:00'),(73,'FL-HIST-0073',2,3,1,'2026-12-14 19:17:00','LIVREE','LIVRAISON',75.500,0.0600,4.530,70.970,5.000,4.000,80.500,5.530,'2026-12-14 19:17:00','2026-12-14 19:17:00'),(74,'FL-HIST-0074',2,4,NULL,'2026-12-14 19:17:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-12-14 19:17:00','2026-12-14 19:17:00'),(75,'FL-HIST-0075',2,4,3,'2026-12-15 09:07:00','LIVREE','LIVRAISON',25.200,0.0600,1.512,23.688,5.000,4.000,30.200,2.512,'2026-12-15 09:07:00','2026-12-15 09:07:00'),(76,'FL-HIST-0076',2,3,NULL,'2026-12-17 09:46:00','LIVREE','RETRAIT',94.000,0.0600,5.640,88.360,0.000,0.000,94.000,5.640,'2026-12-17 09:46:00','2026-12-17 09:46:00'),(77,'FL-HIST-0077',2,4,NULL,'2026-12-17 09:46:00','LIVREE','RETRAIT',29.400,0.0600,1.764,27.636,0.000,0.000,29.400,1.764,'2026-12-17 09:46:00','2026-12-17 09:46:00'),(78,'FL-HIST-0078',2,3,1,'2026-12-18 16:22:00','CONFIRMEE','LIVRAISON',104.500,0.0600,6.270,98.230,5.000,4.000,109.500,7.270,'2026-12-18 16:22:00','2026-12-18 16:22:00'),(79,'FL-HIST-0079',2,3,1,'2026-12-19 11:46:00','CONFIRMEE','LIVRAISON',137.000,0.0600,8.220,128.780,5.000,4.000,142.000,9.220,'2026-12-19 11:46:00','2026-12-19 11:46:00'),(80,'FL-HIST-0080',2,4,NULL,'2026-12-19 11:46:00','CONFIRMEE','RETRAIT',50.400,0.0600,3.024,47.376,0.000,0.000,50.400,3.024,'2026-12-19 11:46:00','2026-12-19 11:46:00');
/*!40000 ALTER TABLE `commandes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `composition_paniers`
--

DROP TABLE IF EXISTS `composition_paniers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `composition_paniers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `panier_saisonnier_id` bigint unsigned NOT NULL,
  `produit_id` bigint unsigned NOT NULL,
  `quantite_incluse` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `composition_paniers_panier_saisonnier_id_produit_id_unique` (`panier_saisonnier_id`,`produit_id`),
  KEY `composition_paniers_produit_id_foreign` (`produit_id`),
  CONSTRAINT `composition_paniers_panier_saisonnier_id_foreign` FOREIGN KEY (`panier_saisonnier_id`) REFERENCES `articles_vendables` (`id`) ON DELETE CASCADE,
  CONSTRAINT `composition_paniers_produit_id_foreign` FOREIGN KEY (`produit_id`) REFERENCES `articles_vendables` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `composition_paniers`
--

LOCK TABLES `composition_paniers` WRITE;
/*!40000 ALTER TABLE `composition_paniers` DISABLE KEYS */;
INSERT INTO `composition_paniers` VALUES (1,3,1,1.00,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,3,2,3.00,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `composition_paniers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `diagnostics_plantes`
--

DROP TABLE IF EXISTS `diagnostics_plantes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `diagnostics_plantes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `agriculteur_id` bigint unsigned NOT NULL,
  `chemin_photo_feuille` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nom_culture` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message_agriculteur` text COLLATE utf8mb4_unicode_ci,
  `maladie_detectee` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `indice_confiance` decimal(5,4) DEFAULT NULL,
  `recommandations` text COLLATE utf8mb4_unicode_ci,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'INDISPONIBLE',
  `date_analyse` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `diagnostics_plantes_agriculteur_id_date_analyse_index` (`agriculteur_id`,`date_analyse`),
  CONSTRAINT `diagnostics_plantes_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `diagnostics_plantes`
--

LOCK TABLES `diagnostics_plantes` WRITE;
/*!40000 ALTER TABLE `diagnostics_plantes` DISABLE KEYS */;
/*!40000 ALTER TABLE `diagnostics_plantes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documents_verification`
--

DROP TABLE IF EXISTS `documents_verification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `documents_verification` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `agriculteur_id` bigint unsigned NOT NULL,
  `administrateur_id` bigint unsigned DEFAULT NULL,
  `type_document` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `chemin_fichier` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EN_ATTENTE',
  `motif_refus` text COLLATE utf8mb4_unicode_ci,
  `date_soumission` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `date_decision` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `documents_verification_agriculteur_id_foreign` (`agriculteur_id`),
  KEY `documents_verification_administrateur_id_foreign` (`administrateur_id`),
  KEY `documents_verification_statut_date_soumission_index` (`statut`,`date_soumission`),
  CONSTRAINT `documents_verification_administrateur_id_foreign` FOREIGN KEY (`administrateur_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `documents_verification_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documents_verification`
--

LOCK TABLES `documents_verification` WRITE;
/*!40000 ALTER TABLE `documents_verification` DISABLE KEYS */;
/*!40000 ALTER TABLE `documents_verification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `echanges_chatbot_clients`
--

DROP TABLE IF EXISTS `echanges_chatbot_clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `echanges_chatbot_clients` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` bigint unsigned NOT NULL,
  `question_client` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `intention_detectee` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'AUTRE',
  `reponse_ia` text COLLATE utf8mb4_unicode_ci,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'INDISPONIBLE',
  `date_echange` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `echanges_chatbot_clients_client_id_date_echange_index` (`client_id`,`date_echange`),
  CONSTRAINT `echanges_chatbot_clients_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `echanges_chatbot_clients`
--

LOCK TABLES `echanges_chatbot_clients` WRITE;
/*!40000 ALTER TABLE `echanges_chatbot_clients` DISABLE KEYS */;
/*!40000 ALTER TABLE `echanges_chatbot_clients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ligne_commandes`
--

DROP TABLE IF EXISTS `ligne_commandes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ligne_commandes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `commande_id` bigint unsigned NOT NULL,
  `article_vendable_id` bigint unsigned NOT NULL,
  `quantite` decimal(10,2) NOT NULL,
  `prix_unitaire_fige` decimal(10,3) NOT NULL DEFAULT '0.000',
  `sous_total_ligne` decimal(10,3) NOT NULL DEFAULT '0.000',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `ligne_commandes_commande_id_foreign` (`commande_id`),
  KEY `ligne_commandes_article_vendable_id_foreign` (`article_vendable_id`),
  CONSTRAINT `ligne_commandes_article_vendable_id_foreign` FOREIGN KEY (`article_vendable_id`) REFERENCES `articles_vendables` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `ligne_commandes_commande_id_foreign` FOREIGN KEY (`commande_id`) REFERENCES `commandes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=120 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ligne_commandes`
--

LOCK TABLES `ligne_commandes` WRITE;
/*!40000 ALTER TABLE `ligne_commandes` DISABLE KEYS */;
INSERT INTO `ligne_commandes` VALUES (1,1,4,8.00,4.200,33.600,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,2,1,1.00,22.000,22.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,2,2,6.00,3.500,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(4,3,1,1.00,22.000,22.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(5,3,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(6,4,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(7,5,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(8,6,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(9,6,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(10,7,4,10.00,4.200,42.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(11,8,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(12,8,2,10.00,3.500,35.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(13,9,4,10.00,4.200,42.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(14,10,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(15,10,2,6.00,3.500,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(16,11,1,1.00,22.000,22.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(17,11,2,6.00,3.500,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(18,12,1,1.00,22.000,22.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(19,12,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(20,13,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(21,14,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(22,14,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(23,15,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(24,16,4,11.00,4.200,46.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(25,17,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(26,17,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(27,18,1,4.00,22.000,88.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(28,18,2,10.00,3.500,35.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(29,19,4,9.00,4.200,37.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(30,20,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(31,20,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(32,21,4,4.00,4.200,16.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(33,22,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(34,22,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(35,23,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(36,24,4,5.00,4.200,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(37,25,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(38,25,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(39,26,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(40,27,4,11.00,4.200,46.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(41,28,4,12.00,4.200,50.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(42,29,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(43,29,2,12.00,3.500,42.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(44,30,4,9.00,4.200,37.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(45,31,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(46,31,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(47,32,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(48,33,4,8.00,4.200,33.600,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(49,34,4,4.00,4.200,16.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(50,35,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(51,35,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(52,36,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(53,37,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(54,37,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(55,38,4,9.00,4.200,37.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(56,39,1,4.00,22.000,88.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(57,39,2,10.00,3.500,35.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(58,40,4,11.00,4.200,46.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(59,41,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(60,41,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(61,42,4,8.00,4.200,33.600,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(62,43,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(63,44,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(64,44,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(65,45,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(66,45,2,5.00,3.500,17.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(67,46,4,5.00,4.200,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(68,47,4,9.00,4.200,37.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(69,48,1,4.00,22.000,88.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(70,48,2,13.00,3.500,45.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(71,49,4,8.00,4.200,33.600,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(72,50,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(73,50,2,11.00,3.500,38.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(74,51,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(75,51,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(76,52,4,5.00,4.200,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(77,53,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(78,53,2,7.00,3.500,24.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(79,54,4,5.00,4.200,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(80,55,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(81,55,2,8.00,3.500,28.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(82,56,4,5.00,4.200,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(83,57,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(84,57,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(85,58,1,4.00,22.000,88.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(86,58,2,14.00,3.500,49.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(87,59,4,13.00,4.200,54.600,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(88,60,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(89,60,2,15.00,3.500,52.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(90,61,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(91,61,2,8.00,3.500,28.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(92,62,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(93,63,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(94,63,2,8.00,3.500,28.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(95,64,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(96,65,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(97,66,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(98,66,2,6.00,3.500,21.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(99,67,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(100,68,1,5.00,22.000,110.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(101,68,2,15.00,3.500,52.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(102,69,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(103,69,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(104,70,4,11.00,4.200,46.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(105,71,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(106,71,2,12.00,3.500,42.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(107,72,4,14.00,4.200,58.800,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(108,73,1,2.00,22.000,44.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(109,73,2,9.00,3.500,31.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(110,74,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(111,75,4,6.00,4.200,25.200,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(112,76,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(113,76,2,8.00,3.500,28.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(114,77,4,7.00,4.200,29.400,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(115,78,1,3.00,22.000,66.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(116,78,2,11.00,3.500,38.500,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(117,79,1,4.00,22.000,88.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(118,79,2,14.00,3.500,49.000,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(119,80,4,12.00,4.200,50.400,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `ligne_commandes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ligne_paniers`
--

DROP TABLE IF EXISTS `ligne_paniers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ligne_paniers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `panier_id` bigint unsigned NOT NULL,
  `article_vendable_id` bigint unsigned NOT NULL,
  `quantite` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ligne_paniers_panier_id_article_vendable_id_unique` (`panier_id`,`article_vendable_id`),
  KEY `ligne_paniers_article_vendable_id_foreign` (`article_vendable_id`),
  CONSTRAINT `ligne_paniers_article_vendable_id_foreign` FOREIGN KEY (`article_vendable_id`) REFERENCES `articles_vendables` (`id`) ON DELETE CASCADE,
  CONSTRAINT `ligne_paniers_panier_id_foreign` FOREIGN KEY (`panier_id`) REFERENCES `paniers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ligne_paniers`
--

LOCK TABLES `ligne_paniers` WRITE;
/*!40000 ALTER TABLE `ligne_paniers` DISABLE KEYS */;
/*!40000 ALTER TABLE `ligne_paniers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `livraisons`
--

DROP TABLE IF EXISTS `livraisons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `livraisons` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `commande_id` bigint unsigned NOT NULL,
  `zone_livraison_id` bigint unsigned NOT NULL,
  `adresse_livraison` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PLANIFIEE',
  `date_prevue` date DEFAULT NULL,
  `date_livraison_reelle` timestamp NULL DEFAULT NULL,
  `notes_livraison` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `livraisons_commande_id_unique` (`commande_id`),
  KEY `livraisons_zone_livraison_id_foreign` (`zone_livraison_id`),
  CONSTRAINT `livraisons_commande_id_foreign` FOREIGN KEY (`commande_id`) REFERENCES `commandes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `livraisons_zone_livraison_id_foreign` FOREIGN KEY (`zone_livraison_id`) REFERENCES `zones_livraison` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `livraisons`
--

LOCK TABLES `livraisons` WRITE;
/*!40000 ALTER TABLE `livraisons` DISABLE KEYS */;
INSERT INTO `livraisons` VALUES (1,1,3,'Adresse de démonstration','LIVREE','2026-10-26','2026-10-26 17:54:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,2,1,'Adresse de démonstration','LIVREE','2026-10-27','2026-10-27 17:40:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,3,1,'Adresse de démonstration','LIVREE','2026-10-29','2026-10-29 19:48:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(4,5,3,'Adresse de démonstration','LIVREE','2026-10-30','2026-10-30 08:18:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(5,6,1,'Adresse de démonstration','LIVREE','2026-10-31','2026-10-31 12:17:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(6,7,3,'Adresse de démonstration','LIVREE','2026-10-31','2026-10-31 12:17:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(7,8,1,'Adresse de démonstration','LIVREE','2026-11-02','2026-11-02 18:09:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(8,10,1,'Adresse de démonstration','LIVREE','2026-11-03','2026-11-03 13:57:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(9,11,1,'Adresse de démonstration','LIVREE','2026-11-04','2026-11-04 16:31:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(10,13,3,'Adresse de démonstration','LIVREE','2026-11-05','2026-11-05 13:37:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(11,14,1,'Adresse de démonstration','LIVREE','2026-11-06','2026-11-06 08:51:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(12,17,1,'Adresse de démonstration','LIVREE','2026-11-08','2026-11-08 12:34:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(13,19,3,'Adresse de démonstration','LIVREE','2026-11-09','2026-11-09 12:55:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(14,20,1,'Adresse de démonstration','LIVREE','2026-11-10','2026-11-10 13:17:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(15,21,3,'Adresse de démonstration','LIVREE','2026-11-10','2026-11-10 13:17:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(16,22,1,'Adresse de démonstration','LIVREE','2026-11-11','2026-11-11 16:43:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(17,23,3,'Adresse de démonstration','LIVREE','2026-11-11','2026-11-11 16:43:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(18,24,3,'Adresse de démonstration','LIVREE','2026-11-12','2026-11-12 17:30:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(19,29,1,'Adresse de démonstration','LIVREE','2026-11-16','2026-11-16 14:31:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(20,30,3,'Adresse de démonstration','LIVREE','2026-11-16','2026-11-16 14:31:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(21,32,3,'Adresse de démonstration','LIVREE','2026-11-17','2026-11-17 08:38:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(22,33,3,'Adresse de démonstration','LIVREE','2026-11-18','2026-11-18 14:05:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(23,34,3,'Adresse de démonstration','LIVREE','2026-11-19','2026-11-19 12:52:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(24,38,3,'Adresse de démonstration','LIVREE','2026-11-21','2026-11-21 08:20:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(25,39,1,'Adresse de démonstration','LIVREE','2026-11-22','2026-11-22 17:14:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(26,40,3,'Adresse de démonstration','LIVREE','2026-11-22','2026-11-22 17:14:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(27,41,1,'Adresse de démonstration','LIVREE','2026-11-23','2026-11-23 15:00:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(28,44,1,'Adresse de démonstration','LIVREE','2026-11-25','2026-11-25 11:50:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(29,47,3,'Adresse de démonstration','LIVREE','2026-11-28','2026-11-28 14:08:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(30,48,1,'Adresse de démonstration','LIVREE','2026-11-29','2026-11-29 11:50:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(31,52,3,'Adresse de démonstration','LIVREE','2026-12-01','2026-12-01 19:16:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(32,53,1,'Adresse de démonstration','LIVREE','2026-12-02','2026-12-02 19:36:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(33,54,3,'Adresse de démonstration','LIVREE','2026-12-02','2026-12-02 19:36:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(34,55,1,'Adresse de démonstration','LIVREE','2026-12-03','2026-12-03 14:26:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(35,57,1,'Adresse de démonstration','LIVREE','2026-12-04','2026-12-04 14:42:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(36,58,1,'Adresse de démonstration','LIVREE','2026-12-05','2026-12-05 09:13:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(37,59,3,'Adresse de démonstration','LIVREE','2026-12-05','2026-12-05 09:13:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(38,60,1,'Adresse de démonstration','LIVREE','2026-12-06','2026-12-06 19:21:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(39,61,1,'Adresse de démonstration','LIVREE','2026-12-08','2026-12-08 10:09:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(40,62,3,'Adresse de démonstration','LIVREE','2026-12-08','2026-12-08 10:09:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(41,66,1,'Adresse de démonstration','LIVREE','2026-12-11','2026-12-11 08:46:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(42,67,3,'Adresse de démonstration','LIVREE','2026-12-11','2026-12-11 08:46:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(43,68,1,'Adresse de démonstration','LIVREE','2026-12-12','2026-12-12 17:20:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(44,70,3,'Adresse de démonstration','LIVREE','2026-12-13','2026-12-13 10:03:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(45,72,3,'Adresse de démonstration','LIVREE','2026-12-14','2026-12-14 12:12:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(46,73,1,'Adresse de démonstration','LIVREE','2026-12-15','2026-12-15 19:17:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(47,75,3,'Adresse de démonstration','LIVREE','2026-12-16','2026-12-16 09:07:00',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(48,78,1,'Adresse de démonstration','PLANIFIEE','2026-12-19',NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(49,79,1,'Adresse de démonstration','PLANIFIEE','2026-12-20',NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `livraisons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_10_12_000001_add_fellahlink_fields_to_users_table',1),(5,'2026_10_12_000002_create_api_tokens_table',1),(6,'2026_10_12_000003_create_profils_agriculteurs_table',1),(7,'2026_10_12_000004_create_documents_verification_table',1),(8,'2026_10_12_000005_create_categories_table',1),(9,'2026_10_12_000006_create_articles_vendables_table',1),(10,'2026_10_12_000007_create_composition_paniers_table',1),(11,'2026_10_12_000008_create_recoltes_table',1),(12,'2026_10_12_000009_create_zones_livraison_table',1),(13,'2026_10_12_000010_create_paniers_table',1),(14,'2026_10_12_000011_create_ligne_paniers_table',1),(15,'2026_10_12_000012_create_commandes_table',1),(16,'2026_10_12_000013_create_ligne_commandes_table',1),(17,'2026_10_12_000014_create_paiements_table',1),(18,'2026_10_12_000015_create_livraisons_table',1),(19,'2026_10_12_000016_create_diagnostics_plantes_table',1),(20,'2026_10_12_000017_create_echanges_chatbot_clients_table',1),(21,'2026_12_20_000001_use_three_decimals_for_money_columns',1),(22,'2026_12_20_000002_add_moderation_fields',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paiements`
--

DROP TABLE IF EXISTS `paiements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paiements` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `commande_id` bigint unsigned NOT NULL,
  `montant` decimal(10,3) NOT NULL DEFAULT '0.000',
  `methode` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `statut` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EN_ATTENTE',
  `est_simule` tinyint(1) NOT NULL DEFAULT '1',
  `reference_transaction` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_paiement` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `paiements_commande_id_unique` (`commande_id`),
  CONSTRAINT `paiements_commande_id_foreign` FOREIGN KEY (`commande_id`) REFERENCES `commandes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=81 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paiements`
--

LOCK TABLES `paiements` WRITE;
/*!40000 ALTER TABLE `paiements` DISABLE KEYS */;
INSERT INTO `paiements` VALUES (1,1,38.600,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,2,48.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,3,44.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(4,4,25.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(5,5,30.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(6,6,102.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(7,7,47.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(8,8,106.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(9,9,42.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(10,10,70.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(11,11,48.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(12,12,46.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(13,13,30.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(14,14,66.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(15,15,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(16,16,46.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(17,17,102.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(18,18,123.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(19,19,42.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(20,20,66.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(21,21,21.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(22,22,66.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(23,23,34.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(24,24,26.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(25,25,61.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(26,26,25.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(27,27,46.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(28,28,50.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(29,29,113.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(30,30,42.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(31,31,68.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(32,32,30.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(33,33,38.600,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(34,34,21.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(35,35,68.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(36,36,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(37,37,97.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(38,38,42.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(39,39,128.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(40,40,51.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(41,41,102.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(42,42,33.600,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(43,43,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(44,44,73.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(45,45,61.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(46,46,21.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(47,47,42.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(48,48,138.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(49,49,33.600,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(50,50,104.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(51,51,68.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(52,52,26.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(53,53,73.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(54,54,26.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(55,55,99.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(56,56,21.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(57,57,102.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(58,58,142.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(59,59,59.600,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(60,60,123.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(61,61,77.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(62,62,34.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(63,63,94.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(64,64,25.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(65,65,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(66,66,70.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(67,67,30.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(68,68,167.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(69,69,97.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(70,70,51.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(71,71,108.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(72,72,63.800,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(73,73,80.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(74,74,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(75,75,30.200,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(76,76,94.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(77,77,29.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(78,78,109.500,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(79,79,142.000,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(80,80,50.400,'PAIEMENT_SIMULE','SIMULE_VALIDE',1,NULL,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `paiements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paniers`
--

DROP TABLE IF EXISTS `paniers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paniers` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `client_id` bigint unsigned NOT NULL,
  `agriculteur_id` bigint unsigned DEFAULT NULL,
  `date_mise_a_jour` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `paniers_client_id_unique` (`client_id`),
  KEY `paniers_agriculteur_id_foreign` (`agriculteur_id`),
  CONSTRAINT `paniers_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `paniers_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paniers`
--

LOCK TABLES `paniers` WRITE;
/*!40000 ALTER TABLE `paniers` DISABLE KEYS */;
/*!40000 ALTER TABLE `paniers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `profils_agriculteurs`
--

DROP TABLE IF EXISTS `profils_agriculteurs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profils_agriculteurs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `agriculteur_id` bigint unsigned NOT NULL,
  `nom_exploitation` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gouvernorat` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `delegation` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `adresse_exploitation` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `statut_verification` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EN_ATTENTE',
  `badge_verifie` tinyint(1) NOT NULL DEFAULT '0',
  `date_verification` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `profils_agriculteurs_agriculteur_id_unique` (`agriculteur_id`),
  KEY `profils_agriculteurs_gouvernorat_badge_verifie_index` (`gouvernorat`,`badge_verifie`),
  CONSTRAINT `profils_agriculteurs_agriculteur_id_foreign` FOREIGN KEY (`agriculteur_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `profils_agriculteurs`
--

LOCK TABLES `profils_agriculteurs` WRITE;
/*!40000 ALTER TABLE `profils_agriculteurs` DISABLE KEYS */;
INSERT INTO `profils_agriculteurs` VALUES (1,3,'Domaine El Zeitouna','Sfax','Agareb','Route d\'Agareb Km 12, Sfax','Exploitation familiale d\'huile d\'olive vierge extra et de légumes de saison.','VERIFIE',1,'2026-12-20 22:44:54','2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,4,'Verger Cap Bon','Nabeul','Menzel Bouzelfa','Route de Grombalia, Menzel Bouzelfa','Productrice d\'oranges Maltaises, citrons et mandarines du Cap Bon.','VERIFIE',1,'2026-12-20 22:44:54','2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,5,'Ferme El Baraka','Kairouan','Sbikha','Zone Agricole Sbikha','Culture maraîchère et piments.','EN_ATTENTE',0,NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `profils_agriculteurs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recoltes`
--

DROP TABLE IF EXISTS `recoltes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recoltes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `produit_id` bigint unsigned NOT NULL,
  `date_recolte` date NOT NULL,
  `date_peremption` date DEFAULT NULL,
  `quantite_recoltee` decimal(10,2) NOT NULL,
  `quantite_restante` decimal(10,2) NOT NULL,
  `quantite_invendue` decimal(10,2) NOT NULL DEFAULT '0.00',
  `unite` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `recoltes_produit_id_date_recolte_index` (`produit_id`,`date_recolte`),
  CONSTRAINT `recoltes_produit_id_foreign` FOREIGN KEY (`produit_id`) REFERENCES `articles_vendables` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recoltes`
--

LOCK TABLES `recoltes` WRITE;
/*!40000 ALTER TABLE `recoltes` DISABLE KEYS */;
INSERT INTO `recoltes` VALUES (1,2,'2026-12-20','2026-12-25',100.00,80.00,0.00,'kg','Lot du matin','2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,4,'2026-12-08','2026-12-18',60.00,9.00,0.00,'kg','Lot de démonstration (alerte invendu)','2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `recoltes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `prenom` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telephone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gouvernorat` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'client',
  `actif` tinyint(1) NOT NULL DEFAULT '1',
  `motif_suspension` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_suspension` timestamp NULL DEFAULT NULL,
  `adresse_par_defaut` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_inscription` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `users_role_actif_index` (`role`,`actif`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'FellahLink','Admin','Admin FellahLink','admin@fellahlink.tn','+216 74 000 001','Sfax','administrateur',1,NULL,NULL,NULL,'2026-12-20 22:44:54',NULL,'$2y$12$yAxnmGz7FZRrOcADLQUmwuHnoSXTAgU5eV7w5YRC9Avxfu0zGHOba',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,'Ben Ali','Salma','Salma Ben Ali','client@fellahlink.tn','+216 22 100 200','Sfax','client',1,NULL,NULL,'Route de Gremda Km 4, Sfax','2026-12-20 22:44:54',NULL,'$2y$12$yAxnmGz7FZRrOcADLQUmwuHnoSXTAgU5eV7w5YRC9Avxfu0zGHOba',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,'Trabelsi','Hedi','Hedi Trabelsi','agriculteur.sfax@fellahlink.tn','+216 98 300 400','Sfax','agriculteur',1,NULL,NULL,NULL,'2026-12-20 22:44:54',NULL,'$2y$12$yAxnmGz7FZRrOcADLQUmwuHnoSXTAgU5eV7w5YRC9Avxfu0zGHOba',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(4,'Khelifi','Amira','Amira Khelifi','agriculteur.nabeul@fellahlink.tn','+216 97 500 600','Nabeul','agriculteur',1,NULL,NULL,NULL,'2026-12-20 22:44:54',NULL,'$2y$12$yAxnmGz7FZRrOcADLQUmwuHnoSXTAgU5eV7w5YRC9Avxfu0zGHOba',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(5,'Gharbi','Karim','Karim Gharbi','agriculteur.attente@fellahlink.tn','+216 55 700 800','Kairouan','agriculteur',1,NULL,NULL,NULL,'2026-12-20 22:44:54',NULL,'$2y$12$yAxnmGz7FZRrOcADLQUmwuHnoSXTAgU5eV7w5YRC9Avxfu0zGHOba',NULL,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `zones_livraison`
--

DROP TABLE IF EXISTS `zones_livraison`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `zones_livraison` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nom_zone` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `gouvernorat` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `frais_client` decimal(10,3) NOT NULL DEFAULT '0.000',
  `cout_estime` decimal(10,3) NOT NULL DEFAULT '0.000',
  `delai_estime_jours` int unsigned NOT NULL DEFAULT '1',
  `est_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `zones_livraison_gouvernorat_est_active_index` (`gouvernorat`,`est_active`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `zones_livraison`
--

LOCK TABLES `zones_livraison` WRITE;
/*!40000 ALTER TABLE `zones_livraison` DISABLE KEYS */;
INSERT INTO `zones_livraison` VALUES (1,'Grand Sfax','Sfax',5.000,4.000,1,1,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(2,'Grand Tunis','Tunis',7.000,5.500,2,1,'2026-12-20 22:44:54','2026-12-20 22:44:54'),(3,'Cap Bon — Nabeul','Nabeul',5.000,4.000,1,1,'2026-12-20 22:44:54','2026-12-20 22:44:54');
/*!40000 ALTER TABLE `zones_livraison` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
