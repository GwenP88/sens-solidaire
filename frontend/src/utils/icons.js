// utils/icons.js
// Icônes centralisées — réutilisables sur tout le site
// Une seule source de vérité pour chaque concept visuel

import { IoPerson } from 'react-icons/io5'
import {
  FiClock, FiImage, FiMapPin, FiX, FiMenu, FiCheck,
  FiChevronUp, FiChevronDown, FiChevronLeft, FiChevronRight, FiArrowUpCircle,
  FiEdit2, FiPause, FiPlay, FiTrash2, FiLogOut,
} from 'react-icons/fi'
import { GrHomeRounded } from 'react-icons/gr'
import { VscQuote } from 'react-icons/vsc'
import { BiCoinStack } from 'react-icons/bi'
import { GiFrance } from 'react-icons/gi'
import { FaHandshakeSimple } from "react-icons/fa6";
import { FaPlay, FaPlaneDeparture, FaHandHoldingHeart, FaEnvelope, FaYoutube, FaLinkedin, FaInstagram, FaFacebook, FaCreditCard, FaFileContract, FaBook, FaFileAlt, FaRegCheckCircle, FaRegTimesCircle, FaLeaf, FaGlobeAmericas, FaHeart, FaUsers, FaTiktok, FaRegBuilding } from 'react-icons/fa'
import { LuUserCheck, LuSend, LuFileSearch, LuMessagesSquare, LuHandshake, LuLuggage, LuRocket } from 'react-icons/lu'

// Icônes génériques — utilisées sur tout le site
export const IconPerson = IoPerson       // âge, profil
export const IconClock = FiClock         // durée, temps
export const IconPin = FiMapPin          // lieu, pays, destination
export const IconMoney = BiCoinStack     // indemnité, prix

// Icônes Mission
export const IconFrance = GiFrance           // mission en France
export const IconAbroad = FaPlaneDeparture   // mission à l'étranger
export const IconGrow = FaHandHoldingHeart   // grandir, s'engager
export const IconBuilding = FaRegBuilding    // corporate
export const IconHand = FaHandshakeSimple    // partenariat
export const IconGallery = FiImage  // galerie photo

// Icônes Inclus / non inclus - page détail mission
export const IconCheck = FaRegCheckCircle
export const IconTimes = FaRegTimesCircle

// Icones Footer
export const IconMail = FaEnvelope
export const IconYoutube = FaYoutube
export const IconLinkedin = FaLinkedin
export const IconInstagram = FaInstagram
export const IconFacebook = FaFacebook
export const IconTikTok = FaTiktok

// Icônes Comment partir — page détail mission
export const IconFlight = FaPlaneDeparture  
export const IconContact = FaEnvelope        
export const IconBooking = FiMapPin
export const IconPayment = FaCreditCard 
export const IconContract = FaFileContract 
export const IconGuide = FaBook 
export const IconFileMission = FaFileAlt 

// Icônes soutenir
export const IconLeaf = FaLeaf
export const IconGlobe = FaGlobeAmericas
export const IconHeart = FaHeart
export const IconPeople = FaUsers

// Icônes Procédure Service Civique — page détail Service Civique
export const IconEligibilite   = LuUserCheck
export const IconCandidature   = LuSend
export const IconEtudeDossier  = LuFileSearch
export const IconEntretien     = LuMessagesSquare
export const IconValidation    = LuHandshake
export const IconPreparation   = LuLuggage
export const IconDepart        = LuRocket

// Icônes de navigation — famille Feather (Fi) : un seul dessin par concept sur tout le site
export const IconClose = FiX                 // fermer (menu mobile, modale)
export const IconMenu = FiMenu               // ouvrir le menu mobile
export const IconHome = GrHomeRounded        // lien Accueil de la Navbar
export const IconChevronUp = FiChevronUp
export const IconChevronDown = FiChevronDown
export const IconChevronLeft = FiChevronLeft
export const IconChevronRight = FiChevronRight
export const IconScrollTop = FiArrowUpCircle // bouton « remonter en haut »

// Icônes d'action du dashboard
export const IconEdit = FiEdit2
export const IconPause = FiPause             // masquer du site
export const IconPublish = FiPlay            // publier sur le site
export const IconDelete = FiTrash2
export const IconYes = FiCheck               // valider, ou information renseignée
export const IconNo = FiX                    // refuser, ou information manquante
export const IconLogout = FiLogOut

// Icônes médias
export const IconVideoPlay = FaPlay          // lancer une vidéo (≠ IconPublish)
export const IconQuote = VscQuote            // guillemets des témoignages
