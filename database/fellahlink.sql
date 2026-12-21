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
INSERT INTO `articles_vendables` VALUES (1,3,1,'PRODUIT','Huile d\'olive extra vierge Chemlali (1L)','Première pression à froid, récolte d\'automne à Agareb.',22.000,'litre',120.00,NULL,1,0,NULL,'2026-12-21 10:13:01','Sfax',0,NULL,NULL,NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,3,2,'PRODUIT','Tomates de plein champ','Tomates fraîches cueillies le matin.',3.500,'kg',80.00,NULL,1,0,NULL,'2026-12-21 10:13:01','Sfax',1,NULL,NULL,NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(3,3,NULL,'PANIER_SAISONNIER','Panier Terroir Sfaxien','1L d\'huile d\'olive Chemlali + 3kg de tomates fraîches.',40.000,'panier',25.00,NULL,1,0,NULL,'2026-12-21 10:13:01',NULL,0,'Automne','2026-12-21','2027-02-04','2026-12-21 10:13:01','2026-12-21 10:13:01'),(4,4,3,'PRODUIT','Oranges Maltaises du Cap Bon','Oranges juteuses cueillies à maturité.',4.200,'kg',150.00,NULL,1,0,NULL,'2026-12-21 10:13:01','Nabeul',1,NULL,NULL,NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01');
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
INSERT INTO `categories` VALUES (1,'Huile d\'olive','Huiles d\'olive vierges et extra','2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,'Légumes','Légumes frais de saison','2026-12-21 10:13:01','2026-12-21 10:13:01'),(3,'Fruits & Agrumes','Fruits et agrumes locaux','2026-12-21 10:13:01','2026-12-21 10:13:01');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `commandes`
--

LOCK TABLES `commandes` WRITE;
/*!40000 ALTER TABLE `commandes` DISABLE KEYS */;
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
INSERT INTO `composition_paniers` VALUES (1,3,1,1.00,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,3,2,3.00,'2026-12-21 10:13:01','2026-12-21 10:13:01');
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ligne_commandes`
--

LOCK TABLES `ligne_commandes` WRITE;
/*!40000 ALTER TABLE `ligne_commandes` DISABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `livraisons`
--

LOCK TABLES `livraisons` WRITE;
/*!40000 ALTER TABLE `livraisons` DISABLE KEYS */;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paiements`
--

LOCK TABLES `paiements` WRITE;
/*!40000 ALTER TABLE `paiements` DISABLE KEYS */;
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
INSERT INTO `profils_agriculteurs` VALUES (1,3,'Domaine El Zeitouna','Sfax','Agareb','Route d\'Agareb Km 12, Sfax','Exploitation familiale d\'huile d\'olive vierge extra et de légumes de saison.','VERIFIE',1,'2026-12-21 10:13:01','2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,4,'Verger Cap Bon','Nabeul','Menzel Bouzelfa','Route de Grombalia, Menzel Bouzelfa','Productrice d\'oranges Maltaises, citrons et mandarines du Cap Bon.','VERIFIE',1,'2026-12-21 10:13:01','2026-12-21 10:13:01','2026-12-21 10:13:01'),(3,5,'Ferme El Baraka','Kairouan','Sbikha','Zone Agricole Sbikha','Culture maraîchère et piments.','EN_ATTENTE',0,NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01');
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recoltes`
--

LOCK TABLES `recoltes` WRITE;
/*!40000 ALTER TABLE `recoltes` DISABLE KEYS */;
INSERT INTO `recoltes` VALUES (1,2,'2026-12-21','2026-12-26',100.00,80.00,0.00,'kg','Lot du matin','2026-12-21 10:13:01','2026-12-21 10:13:01');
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
INSERT INTO `users` VALUES (1,'FellahLink','Admin','Admin FellahLink','admin@fellahlink.tn','+216 74 000 001','Sfax','administrateur',1,NULL,NULL,NULL,'2026-12-21 10:13:01',NULL,'$2y$12$LBYeqQsbILaNN.B/6c1rJ.2n1s1zZfuSZrLQAicw91SWJ4UIclOKO',NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,'Ben Ali','Salma','Salma Ben Ali','client@fellahlink.tn','+216 22 100 200','Sfax','client',1,NULL,NULL,'Route de Gremda Km 4, Sfax','2026-12-21 10:13:01',NULL,'$2y$12$LBYeqQsbILaNN.B/6c1rJ.2n1s1zZfuSZrLQAicw91SWJ4UIclOKO',NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(3,'Trabelsi','Hedi','Hedi Trabelsi','agriculteur.sfax@fellahlink.tn','+216 98 300 400','Sfax','agriculteur',1,NULL,NULL,NULL,'2026-12-21 10:13:01',NULL,'$2y$12$LBYeqQsbILaNN.B/6c1rJ.2n1s1zZfuSZrLQAicw91SWJ4UIclOKO',NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(4,'Khelifi','Amira','Amira Khelifi','agriculteur.nabeul@fellahlink.tn','+216 97 500 600','Nabeul','agriculteur',1,NULL,NULL,NULL,'2026-12-21 10:13:01',NULL,'$2y$12$LBYeqQsbILaNN.B/6c1rJ.2n1s1zZfuSZrLQAicw91SWJ4UIclOKO',NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(5,'Gharbi','Karim','Karim Gharbi','agriculteur.attente@fellahlink.tn','+216 55 700 800','Kairouan','agriculteur',1,NULL,NULL,NULL,'2026-12-21 10:13:01',NULL,'$2y$12$LBYeqQsbILaNN.B/6c1rJ.2n1s1zZfuSZrLQAicw91SWJ4UIclOKO',NULL,'2026-12-21 10:13:01','2026-12-21 10:13:01');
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
INSERT INTO `zones_livraison` VALUES (1,'Grand Sfax','Sfax',5.000,4.000,1,1,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(2,'Grand Tunis','Tunis',7.000,5.500,2,1,'2026-12-21 10:13:01','2026-12-21 10:13:01'),(3,'Cap Bon — Nabeul','Nabeul',5.000,4.000,1,1,'2026-12-21 10:13:01','2026-12-21 10:13:01');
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
