/**
 * Données initiales : compte administrateur (depuis .env) + projets et articles de DÉMONSTRATION.
 * Les éléments de démo sont marqués isDemo=true et se suppriment en un clic depuis le tableau de bord.
 * Lancement : npm run db:seed
 */
import { PrismaClient, type Domain, type ProjectStatus } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

type DemoProject = {
  title: string; slug: string; domain: Domain; status: ProjectStatus; territory: string; locationName: string
  lat: number; lng: number; start: string; end: string; budget: number; donor: string; partners: string
  target: number; reached: number; women: number; summary: string; description: string
}

const DEMO_PROJECTS: DemoProject[] = [
  {
    title: "Walimu Kesho – Épargne et crédit des enseignants de Bukavu", slug: "walimu-kesho-bukavu", domain: "EDUCATION", status: "EN_COURS",
    territory: "Bukavu (ville)", locationName: "Communes d'Ibanda, Kadutu et Bagira", lat: -2.5083, lng: 28.8608, start: "2027-01-15", end: "2028-12-31",
    budget: 85000, donor: "Partenaire (démo)", partners: "Écoles conventionnées de Bukavu", target: 600, reached: 240, women: 46,
    summary: "Mise en place d'un dispositif d'épargne, de crédit et de préparation à la retraite pour le personnel enseignant.",
    description: "## Contexte\nLes enseignants disposent de peu d'outils pour sécuriser leurs revenus et préparer leur retraite.\n\n## Activités\n- Constitution de groupes d'épargne par école\n- Formation en éducation financière\n- Crédits à taux social pour les besoins familiaux et les AGR\n\n## Résultats attendus\n- 600 enseignants membres\n- Un fonds de prévoyance retraite opérationnel",
  },
  {
    title: "Scolarisation et protection des enfants orphelins et vulnérables à Kabare", slug: "scolarisation-oev-kabare", domain: "EDUCATION", status: "EN_COURS",
    territory: "Kabare", locationName: "Katana", lat: -2.2333, lng: 28.8333, start: "2027-02-01", end: "2028-07-31",
    budget: 120000, donor: "Partenaire (démo)", partners: "Bureau gestionnaire des écoles", target: 1500, reached: 820, women: 52,
    summary: "Kits scolaires, frais de scolarité, réhabilitation de 6 salles de classe et comités de protection de l'enfant.",
    description: "## Activités\n- Prise en charge scolaire de 1 500 OEV\n- Réhabilitation et équipement de 6 salles de classe\n- Mise en place de comités communautaires de protection de l'enfant",
  },
  {
    title: "Prise en charge holistique des survivantes de VBG à Walungu", slug: "vbg-walungu", domain: "SANTE", status: "EN_COURS",
    territory: "Walungu", locationName: "Walungu-centre", lat: -2.629, lng: 28.668, start: "2027-03-01", end: "2028-02-28",
    budget: 150000, donor: "Partenaire (démo)", partners: "Zone de santé de Walungu", target: 900, reached: 410, women: 94,
    summary: "Accompagnement médical, psychosocial, juridique et réinsertion socio-économique des survivant(e)s.",
    description: "## Approche\nPrise en charge centrée sur la survivante, confidentielle et intégrée (médical, psychosocial, juridique, socio-économique).\n\n> Aucune information identifiante n'est publiée.",
  },
  {
    title: "Eau, hygiène et assainissement dans les écoles d'Idjwi", slug: "wash-ecoles-idjwi", domain: "SANTE", status: "PLANIFIE",
    territory: "Idjwi", locationName: "Idjwi Nord", lat: -2.15, lng: 29.05, start: "2027-09-01", end: "2028-06-30",
    budget: 70000, donor: "Partenaire (démo)", partners: "Comités WASH scolaires", target: 4000, reached: 0, women: 50,
    summary: "Points d'eau, latrines séparées et clubs d'hygiène dans 10 écoles primaires.",
    description: "## Activités prévues\n- Construction de 10 points d'eau\n- Latrines séparées filles / garçons\n- Clubs d'hygiène et sensibilisation au lavage des mains",
  },
  {
    title: "Relance agricole et champs écoles paysans à Kalehe", slug: "relance-agricole-kalehe", domain: "AGRO", status: "EN_COURS",
    territory: "Kalehe", locationName: "Minova", lat: -1.705, lng: 29.0, start: "2027-01-10", end: "2027-12-31",
    budget: 98000, donor: "Partenaire (démo)", partners: "Inspection de l'agriculture", target: 1200, reached: 1050, women: 61,
    summary: "Semences améliorées, outils aratoires et 20 champs écoles paysans pour les ménages déplacés et d'accueil.",
    description: "## Résultats\n- 20 champs écoles paysans fonctionnels\n- Distribution de semences améliorées de haricot et de maïs\n- Suivi de la consommation alimentaire des ménages",
  },
  {
    title: "Nutrition communautaire et jardins potagers à Mwenga", slug: "nutrition-mwenga", domain: "AGRO", status: "TERMINE",
    territory: "Mwenga", locationName: "Kamituga", lat: -3.06, lng: 28.18, start: "2026-01-01", end: "2026-12-31",
    budget: 45000, donor: "Partenaire (démo)", partners: "Relais communautaires", target: 500, reached: 530, women: 72,
    summary: "Dépistage de la malnutrition, démonstrations culinaires et jardins potagers familiaux.",
    description: "Projet terminé : 530 ménages accompagnés et 120 enfants référés vers les structures de santé.",
  },
  {
    title: "Associations Villageoises d'Épargne et de Crédit à Uvira", slug: "avec-uvira", domain: "AVEC", status: "EN_COURS",
    territory: "Uvira", locationName: "Plaine de la Ruzizi", lat: -3.3953, lng: 29.1378, start: "2027-04-01", end: "2029-03-31",
    budget: 110000, donor: "Partenaire (démo)", partners: "Coopératives agricoles locales", target: 2400, reached: 960, women: 78,
    summary: "Création de 80 AVEC, éducation financière et appui aux activités génératrices de revenus.",
    description: "## Objectifs\n- 80 AVEC autonomes\n- 2 400 membres dont au moins 70 % de femmes\n- Lancement de 600 AGR",
  },
  {
    title: "Autonomisation économique des femmes à Fizi", slug: "femmes-agr-fizi", domain: "AVEC", status: "PLANIFIE",
    territory: "Fizi", locationName: "Baraka", lat: -4.11, lng: 29.09, start: "2027-10-01", end: "2028-09-30",
    budget: 60000, donor: "Partenaire (démo)", partners: "Associations féminines de Baraka", target: 800, reached: 0, women: 100,
    summary: "Formation à l'entrepreneuriat, kits de démarrage et mise en réseau des femmes entrepreneures.",
    description: "Projet en préparation, en lien avec la prise en charge socio-économique des survivantes de VBG.",
  },
  {
    title: "Reboisement et agroforesterie communautaire à Shabunda", slug: "agroforesterie-shabunda", domain: "ENVIRONNEMENT", status: "EN_COURS",
    territory: "Shabunda", locationName: "Shabunda-centre", lat: -2.7, lng: 27.333, start: "2027-02-15", end: "2028-12-31",
    budget: 75000, donor: "Partenaire (démo)", partners: "Comités environnementaux", target: 1000, reached: 380, women: 44,
    summary: "Pépinières communautaires, 100 000 plants agroforestiers et foyers améliorés.",
    description: "## Activités\n- 5 pépinières communautaires\n- 100 000 plants mis en terre\n- Diffusion de 500 foyers améliorés",
  },
]

async function main() {
  // 1. Administrateur initial (facultatif)
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password && (await prisma.user.count()) === 0) {
    if (password.length < 10) throw new Error("SEED_ADMIN_PASSWORD doit contenir au moins 10 caractères")
    await prisma.user.create({ data: { name: "Administrateur ORESADE", email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) } })
    console.log(`✔ Compte administrateur créé : ${email}`)
  }

  // 2. Projets de démonstration (uniquement si la base est vide)
  if ((await prisma.project.count()) === 0) {
    for (const p of DEMO_PROJECTS) {
      await prisma.project.create({
        data: {
          title: p.title, slug: p.slug, domain: p.domain, status: p.status, territory: p.territory, locationName: p.locationName,
          lat: p.lat, lng: p.lng, startDate: new Date(p.start), endDate: new Date(p.end), budget: p.budget, donor: p.donor, partners: p.partners,
          beneficiariesTarget: p.target, beneficiariesReached: p.reached, womenPct: p.women, summary: p.summary, description: p.description, isDemo: true,
        },
      })
    }
    console.log(`✔ ${DEMO_PROJECTS.length} projets de démonstration créés`)
  }

  // 3. Articles de démonstration
  if ((await prisma.article.count()) === 0) {
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } })
    const now = Date.now()
    const articles = [
      {
        title: "Naissance de l'ORESADE à Bukavu", slug: "naissance-oresade", category: "Communiqué",
        excerpt: "L'Organisation pour la Résilience, la Santé et le Développement Éducatif a tenu son Assemblée Générale constitutive à Bukavu.",
        body: "## Une nouvelle organisation au service des communautés\nLes membres fondateurs ont adopté les statuts et le règlement d'ordre intérieur de l'ORESADE, et élu les organes de gouvernance.\n\n## Cinq domaines d'intervention\n- Éducation, protection de l'enfance et « Walimu Kesho »\n- Santé communautaire et prise en charge des VBG\n- Sécurité alimentaire et développement rural\n- Microfinance communautaire et AVEC\n- Environnement et climat",
      },
      {
        title: "Lancement du programme Walimu Kesho", slug: "lancement-walimu-kesho", category: "Actualité",
        excerpt: "Un dispositif d'épargne et de crédit pour renforcer la résilience financière des enseignants.",
        body: "Le programme **Walimu Kesho** (« les enseignants de demain ») accompagne le personnel éducatif dans la constitution d'une épargne et la préparation de la retraite.",
      },
      {
        title: "Journée de sensibilisation à l'hygiène dans les écoles", slug: "journee-hygiene-ecoles", category: "Événement",
        excerpt: "Élèves et enseignants mobilisés autour du lavage des mains et de la gestion de l'eau.",
        body: "Les agents de santé communautaire de l'ORESADE ont animé des séances pratiques de lavage des mains et de gestion de l'eau potable.",
      },
    ]
    for (const [i, a] of articles.entries()) {
      await prisma.article.create({ data: { ...a, status: "PUBLISHED", publishedAt: new Date(now - i * 5 * 86400_000), authorId: admin?.id, isDemo: true } })
    }
    console.log(`✔ ${articles.length} articles de démonstration créés`)
  }
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
