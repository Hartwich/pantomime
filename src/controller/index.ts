import type { ControllerLayoutKey, SupportedLanguage } from "@open-party-lab/game-core";
import { pantomimeManifest } from "../manifest.js";
import type { PantomimeState } from "../protocol.js";
interface ControllerContext {
  state: { getServerTime?: () => number; preferredLanguage?: SupportedLanguage; room?: { language?: SupportedLanguage } | null;
    player?: { id: string } | null; game?: { phase?: string; state?: unknown } | null };
  onInput(input: unknown): void;
}
export const controllerGame = {
  id: pantomimeManifest.id, layoutKey: "social_party" as ControllerLayoutKey,
  buildLayout({ state, onInput }: ControllerContext) {
    const game = (state.game?.state ?? {}) as Partial<PantomimeState>;
    const language = state.room?.language ?? state.preferredLanguage ?? "de";
    const id = state.player?.id ?? "";
    const say = (de: string, en: string, es: string, fr: string, ptBR: string) => ({ de, en, es, fr, "pt-BR": ptBR })[language];
    const actor = Boolean(id && id === game.actorPlayerId);
    const own = game.players?.find((p) => p.id === id);
    const eligible = Boolean(own && !actor && (game.mode !== "team" || own.teamId === game.actorTeamId));
    const playing = state.game?.phase === "playing";
    const acting = playing && game.stage === "acting";
    const reviewing = playing && game.stage === "review";
    const locked = acting && game.inputLockedUntil != null;
    const guessFeedback = locked && game.lastGuess?.playerId === id ? game.lastGuess.term : undefined;
    const send = (input: Record<string, unknown>) => {
      if (!playing || !id || !game.roundId || !own) return;
      onInput({ ...input, playerId: id, roundId: game.roundId, turnNumber: game.turnNumber, wordToken: game.wordToken, sentAt: Date.now() });
    };
    const teamLabel = game.actorTeamId === "team1" ? "Team 1" : "Team 2";
    return {
      kind: "social_party" as const, title: say("Pantomime", "Charades", "Mímica", "Mimes", "Mímica"), language,
      stage: "waiting" as const, taskKind: "pick" as const,
      statusLabel: !playing ? say("Gleich geht’s los", "Get ready", "Prepárense", "À vous de jouer", "Prepare-se")
        : reviewing ? actor ? say("Treffer prüfen", "Check the guesses", "Revisa los aciertos", "Vérifiez les réponses", "Confira os acertos") : say("Zug-Auswertung", "Turn results", "Resultados del turno", "Résultats du tour", "Resultado do turno")
        : game.stage === "ready" ? actor ? say("Aufdecken & starten", "Reveal to start", "Revela para empezar", "Révélez pour commencer", "Revele para começar") : say(`${game.actorName ?? "…"} ist dran`, `${game.actorName ?? "…"} is next`, `Sigue ${game.actorName ?? "…"}`, `À ${game.actorName ?? "…"}`, `É a vez de ${game.actorName ?? "…"}`)
        : actor ? say("Stelle diesen Begriff dar!", "Act this out!", "¡Representa la palabra!", "Mimez le mot !", "Encene a palavra!")
        : eligible ? say("Rate laut mit!", "Guess out loud!", "¡Adivina en voz alta!", "Devinez à voix haute !", "Adivinhe em voz alta!") : say("Schau diesem Zug zu", "Watch this turn", "Observa este turno", "Regardez ce tour", "Acompanhe este turno"),
      helperText: reviewing ? actor
        ? say("Nimm falsche Treffer zurück oder ordne Begriffe richtig zu. Erst mit Weiter geht es zur nächsten Person.", "Remove incorrect claims or assign words to the right person. Continue when you are done.", "Retira los aciertos incorrectos o asígnalos a la persona correcta. Continúa cuando termines.", "Retirez les mauvaises réponses ou attribuez-les à la bonne personne. Continuez une fois terminé.", "Desfaça os acertos incorretos ou atribua-os à pessoa certa. Continue quando terminar.")
        : say(`${game.actorName ?? "…"} prüft die Treffer und gibt danach weiter.`, `${game.actorName ?? "…"} checks the claims and controls the handover.`, `${game.actorName ?? "…"} revisa los aciertos y controla el cambio de turno.`, `${game.actorName ?? "…"} vérifie les réponses et lance le passage de tour.`, `${game.actorName ?? "…"} confere os acertos e controla a troca de turno.`)
        : game.stage === "ready" ? actor
          ? say(`Deine ${(game.durationMs ?? 60000) / 1000} Sekunden starten erst beim Aufdecken des ersten Begriffs.`, `Your ${(game.durationMs ?? 60000) / 1000} seconds start only when you reveal the first word.`, `Tus ${(game.durationMs ?? 60000) / 1000} segundos empiezan al revelar la primera palabra.`, `Vos ${(game.durationMs ?? 60000) / 1000} secondes commencent lorsque vous révélez le premier mot.`, `Seus ${(game.durationMs ?? 60000) / 1000} segundos começam quando você revelar a primeira palavra.`)
          : say("Die Zeit läuft noch nicht.", "The clock has not started yet.", "El reloj aún no ha empezado.", "Le chrono n’a pas encore démarré.", "O cronômetro ainda não começou.")
        : actor ? say(`Nur Gesten. Noch ${(game.skipLimit ?? 3) - (game.skipsUsed ?? 0)}× Weiter in diesem Zug.`, `Gestures only. Skips left: ${(game.skipLimit ?? 3) - (game.skipsUsed ?? 0)}.`, `Solo gestos. Saltos disponibles: ${(game.skipLimit ?? 3) - (game.skipsUsed ?? 0)}.`, `Gestes uniquement. Passes restantes : ${(game.skipLimit ?? 3) - (game.skipsUsed ?? 0)}.`, `Só gestos. Pulos restantes: ${(game.skipLimit ?? 3) - (game.skipsUsed ?? 0)}.`)
        : eligible ? say("Erst richtig laut raten, dann Erraten drücken. Danach kommt sofort der nächste Begriff.", "Tap Guessed only after saying the correct word. The next word appears immediately.", "Di la palabra correcta antes de pulsar ¡Adivinada! La siguiente aparece enseguida.", "Dites le bon mot avant d’appuyer sur Trouvé. Le suivant apparaît aussitôt.", "Fale a palavra certa antes de tocar em Acertei! A próxima aparece na hora.")
        : game.mode === "team" && own ? say(`${teamLabel} rät. Dein Team schaut zu.`, `${teamLabel} is guessing. Your team is watching.`, `${teamLabel} está adivinando. Tu equipo observa.`, `${teamLabel} devine. Votre équipe regarde.`, `${teamLabel} está adivinhando. Seu time está assistindo.`)
        : say("Du spielst ab dem nächsten Zug mit.", "You can join from the next turn.", "Te unes en el próximo turno.", "Vous pourrez participer au prochain tour.", "Você pode entrar no próximo turno."),
      secret: actor && acting && game.secretTerm ? { label: say("Dein Begriff", "Your word", "Tu palabra", "Votre mot", "Sua palavra"), term: game.secretTerm, initiallyVisible: true } : undefined,
      feedback: guessFeedback ? { label: say("Erraten!", "Guessed!", "¡Adivinada!", "Trouvé !", "Acertei!"), term: guessFeedback } : undefined,
      score: game.mode === "team" && own ? game.teamScores?.[own.teamId] ?? 0 : game.gameScores?.[id] ?? 0,
      deadline: acting ? game.finishAt ?? undefined : undefined,
      getServerTime: state.getServerTime,
      resetKey: `${game.roundId}:${game.turnNumber}:${game.stage}:${game.wordToken}`,
      hasSubmitted: false, disabled: !playing, choices: [],
      actions: !playing ? [] : actor && game.stage === "ready"
        ? [{ id: "reveal", label: say("Ersten Begriff aufdecken & starten", "Reveal first word & start", "Revela la primera palabra y empieza", "Révélez le premier mot et commencez", "Revele a primeira palavra e comece"), onPress: () => send({ type: "pantomime:reveal" }) }]
        : actor && acting ? [{ id: "skip", label: say(`Weiter · noch ${(game.skipLimit ?? 0) - (game.skipsUsed ?? 0)}×`, `Next · ${(game.skipLimit ?? 0) - (game.skipsUsed ?? 0)} skips left`, `Saltar · quedan ${(game.skipLimit ?? 0) - (game.skipsUsed ?? 0)}`, `Passer · ${(game.skipLimit ?? 0) - (game.skipsUsed ?? 0)} restantes`, `Pular · restam ${(game.skipLimit ?? 0) - (game.skipsUsed ?? 0)}`),
          disabled: locked || (game.skipsUsed ?? 0) >= (game.skipLimit ?? 0), onPress: () => send({ type: "pantomime:skip" }) }]
        : eligible && acting ? [{ id: "claim", label: say("Erraten!", "Guessed!", "¡Adivinada!", "Trouvé !", "Acertei!"), disabled: locked, onPress: () => send({ type: "pantomime:claim" }) }]
        : actor && reviewing ? [{ id: "continue", label: say("Bestätigen & nächste Person →", "Confirm & next actor →", "Confirmar y pasar a la siguiente persona →", "Confirmer et passer à la prochaine personne →", "Confirmar e passar para a próxima pessoa →"), onPress: () => send({ type: "pantomime:continue" }) }] : [],
      review: reviewing ? {
        title: say("Begriffe & Treffer", "Words & claims", "Palabras y aciertos", "Mots et réponses", "Palavras e acertos"), editable: actor,
        unassignedLabel: say("Kein Punkt", "No point", "Sin punto", "Aucun point", "Sem ponto"),
        entries: (game.entries ?? []).map((entry) => ({ id: entry.id, label: entry.term, selectedId: entry.guesserPlayerId ?? "",
          note: entry.status === "skipped" ? say("Übersprungen / zurückgenommen", "Skipped / removed", "Saltada / retirada", "Passé / retiré", "Pulada / removida")
            : entry.status === "timeout" ? say("Zeit abgelaufen", "Time expired", "Tiempo agotado", "Temps écoulé", "Tempo esgotado") : undefined })),
        options: (game.players ?? []).filter((p) => p.id !== game.actorPlayerId && (game.mode !== "team" || p.teamId === game.actorTeamId))
          .map((p) => ({ id: p.id, label: p.name })),
        onAssign: (entryId: string, guesserPlayerId: string) => send({ type: "pantomime:assign", entryId, guesserPlayerId: guesserPlayerId || null })
      } : undefined,
      onSubmitPick: () => {}, onVote: () => {}, onSubmitText: () => {}, onSubmitAvatar: () => {}, onSubmitMedia: () => {}
    };
  }
} as const;
