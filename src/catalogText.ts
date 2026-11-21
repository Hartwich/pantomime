import type { LocalizedGameTextMap } from "@open-party-lab/game-core";

export const pantomimeText = {
  "de": {
    "displayName": "Pantomime",
    "description": "Begriffe ohne Worte darstellen, Treffer sammeln und gemeinsam prüfen.",
    "lobbySetup": {
      "title": "Pantomime einrichten",
      "fields": {
        "mode": {
          "label": "Spielmodus"
        },
        "category": {
          "label": "Begriffe"
        },
        "duration": {
          "label": "Sekunden pro Darsteller"
        },
        "skips": {
          "label": "Weiter pro Darsteller-Zug"
        }
      }
    },
    "visual": {
      "eyebrow": "Schauspiel"
    }
  },
  "en": {
    "displayName": "Charades",
    "description": "Act out words, claim correct guesses and review them together.",
    "lobbySetup": {
      "title": "Set up Charades",
      "fields": {
        "mode": {
          "label": "Game mode",
          "options": {
            "solo": {
              "label": "Free-for-all",
              "description": "Everyone except the actor guesses and claims their own correct answers."
            },
            "team": {
              "label": "Teams",
              "description": "Two teams alternate by join order. Only the active team guesses. Requires at least 4 players."
            }
          }
        },
        "category": {
          "label": "Words",
          "options": {
            "standard": {
              "label": "Family",
              "description": "124 family-friendly prompts."
            },
            "adult": {
              "label": "18+",
              "description": "76 adult prompts about sex, relationships and nightlife."
            },
            "all": {
              "label": "All",
              "description": "Family and adult prompts mixed together. For adult groups."
            }
          }
        },
        "duration": {
          "label": "Seconds per actor"
        },
        "skips": {
          "label": "Skips per actor turn"
        }
      }
    },
    "visual": {
      "eyebrow": "Acting"
    }
  },
  es: {
    displayName: "Mímica",
    description: "Representen palabras sin hablar, sumen aciertos y revísenlos juntos.",
    lobbySetup: { title: "Configurar Mímica", fields: {
      mode: { label: "Modo de juego", options: { solo: { label: "Todos contra todos", description: "Todos menos quien actúa adivinan y reclaman sus aciertos." }, team: { label: "Equipos", description: "Dos equipos alternan según el orden de entrada. Solo adivina el equipo activo. Mínimo 4 personas." } } },
      category: { label: "Palabras", options: { standard: { label: "Familiar", description: "124 palabras aptas para toda la familia." }, adult: { label: "18+", description: "76 palabras para adultos sobre sexo, relaciones y vida nocturna." }, all: { label: "Todas", description: "Mezcla de palabras familiares y para adultos." } } },
      duration: { label: "Segundos por turno" }, skips: { label: "Saltos por turno" }
    } }, visual: { eyebrow: "Actuación" }
  },
  fr: {
    displayName: "Mimes",
    description: "Mimez des mots sans parler, marquez des points et vérifiez les réponses ensemble.",
    lobbySetup: { title: "Configurer les mimes", fields: {
      mode: { label: "Mode de jeu", options: { solo: { label: "Chacun pour soi", description: "Tout le monde sauf la personne qui mime devine et réclame ses bonnes réponses." }, team: { label: "Équipes", description: "Deux équipes jouent à tour de rôle selon l’ordre d’arrivée. Seule l’équipe active devine. 4 personnes minimum." } } },
      category: { label: "Mots", options: { standard: { label: "Tout public", description: "124 mots adaptés à toute la famille." }, adult: { label: "18+", description: "76 mots pour adultes sur le sexe, les relations et les sorties." }, all: { label: "Tous", description: "Mélange de mots tout public et adultes." } } },
      duration: { label: "Secondes par tour" }, skips: { label: "Passes par tour" }
    } }, visual: { eyebrow: "Mime" }
  },
  "pt-BR": {
    displayName: "Mímica",
    description: "Encenem palavras sem falar, marquem acertos e confiram tudo juntos.",
    lobbySetup: { title: "Configurar Mímica", fields: {
      mode: { label: "Modo de jogo", options: { solo: { label: "Cada um por si", description: "Todos, menos quem está encenando, tentam adivinhar e reivindicam os acertos." }, team: { label: "Equipes", description: "Duas equipes se alternam pela ordem de entrada. Só a equipe da vez pode adivinhar. Mínimo de 4 pessoas." } } },
      category: { label: "Palavras", options: { standard: { label: "Para toda a família", description: "124 palavras para toda a família." }, adult: { label: "18+", description: "76 palavras adultas sobre sexo, relacionamentos e vida noturna." }, all: { label: "Todas", description: "Mistura de palavras para toda a família e adultas." } } },
      duration: { label: "Segundos por pessoa" }, skips: { label: "Pulos por turno" }
    } }, visual: { eyebrow: "Atuação" }
  }
} as const satisfies LocalizedGameTextMap;
