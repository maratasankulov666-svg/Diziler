# Итальянский перевод серии 1 и шортса (те же куски и говорящие, что e*/segs.json) -> e*/it/segs_it.json, paras_it.json
# Мили переведены в км (≈1,6), числа словами (для TTS). python make_it.py
import json
E1 = [
["Alle sei e dodici del mattino, il sole sorge. Poi cambia idea. E comincia a tornare giù. A est."],
["La Terra ha smesso di girare. Non ha rallentato. Si è fermata."],
["E ora il tramonto striscia sull'America a quattro chilometri all'ora. La velocità di una camminata lenta. Dietro arriva una notte che durerà sei mesi. Quaranta gradi sotto zero. Nessuna alba. Nessuna pietà."],
["Quindi sulla Terra resta una sola regola. Cammina con il tramonto, e vivi. Fermati, e la notte ti prende."],
["Il giorno quarantuno, smetterai di camminare. Ti siederai nella neve e guarderai l'ultima luce andarsene. Di proposito."],
["E il motivo comincia con una telefonata di tua madre."],
["Hai diciannove anni. Consegni pizze a Houston, in Texas, su uno scooter con lo specchietto rotto. Tua madre fa l'infermiera. Turni di notte. Tuo fratello Benny ha nove anni. Ha l'asma, uno zaino coi dinosauri, e un'opinione su tutto."],
["Lunedì, Benny guarda l'orologio, poi la finestra.", "Il sole è in ritardo.", "Gli dici che il sole non è mai in ritardo. Ti sbagli."],
["Il tramonto dovrebbe essere alle sei e cinque. Arriva alle sei e trentuno. Ventisei minuti di ritardo. Tutti i canali dicono la stessa cosa. La Terra sta rallentando. Nessuno sa perché. Tutti hanno una teoria. Nessuno ha un piano."],
["Ecco cosa ancora non sai. All'equatore, il suolo si muove a milleseicento chilometri all'ora. Ogni oceano, ogni nuvola, ogni persona sulla Terra viaggia su una palla che gira. E quella palla sta frenando."],
["Al quarto giorno, un giorno dura quaranta ore. Le scuole sono chiuse. Ai distributori, file lunghe un chilometro e mezzo. E il vento non si ferma mai. Sempre da ovest. Sempre freddo."],
["Poi il mare se ne va. Porti Benny alla spiaggia di Galveston, e la spiaggia è più lunga. Ottocento metri più lunga. Pesci che sbattono sulla sabbia bagnata. Un peschereccio sdraiato su un fianco, come un cane che dorme."],
["La rotazione spingeva gli oceani verso l'equatore, come l'acqua in un secchio che fai girare sopra la testa. Ora la rotazione si spegne. E l'acqua scivola verso nord. Verso i poli. Il Golfo del Messico si sta svuotando."],
["Benny raccoglie una stella marina e fa la domanda a cui nessuno in TV risponde.", "Dove va a finire tutta l'acqua?", "Ricordati di quella stella marina. La terrà nel suo zaino coi dinosauri fino alla fine."],
["Giorno nove. Le sei e dodici del mattino. Tua madre è in ospedale, nel turno di notte. Tu sei sul tetto con Benny, avvolti in una coperta, a guardare l'alba. Il sole sale di una spanna sopra le case. E si ferma."],
["Resta lì tutto il giorno. Tutta la notte. L'intera strada è fuori, a guardare a est, ad aspettare che si muova. I cani non smettono di abbaiare. La nonna di qualcuno prega ad alta voce."],
["Il giorno dieci, si muove. All'indietro. Piano, piano, il sole torna a scendere a est. Da dove era venuto."],
["Ecco perché. La Terra ha smesso di girare, ma vola ancora intorno al sole. Una volta all'anno. Quindi ora, un giorno dura un anno. Sei mesi di luce. Sei mesi di notte. E il sole sorge a ovest e tramonta a est."],
["Questo è il Sistema di Allerta di Emergenza. La notte si avvicina da ovest. La notte durerà circa sei mesi. Le temperature scenderanno sotto i quaranta gradi sotto zero. Andate verso est. Restate nella luce."],
["Fai i conti. La notte avanza di quasi cento chilometri al giorno. Una persona a piedi ne fa trenta. Ogni giorno ne perdi settanta. In una settimana, il buio raggiunge chiunque cammini."],
["Il telefono vibra. La mamma. Dietro la sua voce, allarmi, macchinari che suonano, qualcuno che urla di chiamare un medico."],
["Ascoltami. Prendi Benny. Prendi i suoi inalatori, tutti. Cammina verso est. Non aspettarmi.", "Le chiedi: e tu?", "Ho pazienti che non possono camminare. Qualcuno deve restare. Ti troverò. Te lo prometto. Ora promettimi che camminerai."],
["Lo prometti. La linea cade. Sentirai di nuovo la sua voce. Ma non da questo telefono."],
["Fai lo zaino in quattro minuti. Acqua. Burro di arachidi. Il cappotto invernale della mamma, per Benny. Tre inalatori. Controlli il contatore di quello nuovo. Novantatré spruzzi. Ricordati quel numero."],
["L'Interstate dieci, verso est. Non è più un'autostrada. È un fiume di gente. Auto senza benzina, spinte a mano. Carrelli della spesa. Un uomo che porta sulla schiena la sua vecchia madre. Benny è dietro di te sullo scooter delle pizze, ti stringe la vita. Un quarto di serbatoio tra voi e la notte."],
["Guardi indietro, e la vedi. A ovest, il cielo non è più arancione. È un muro blu scuro. Ogni ora è un po' più vicino. E quando il vento soffia da lì, il fiato diventa bianco."],
["Poi senti i clacson. Una fila di camion si fa strada tra la folla. Autocisterne. Rimorchi riscaldati con le luci accese ai finestrini. Sul primo camion, un uomo con un megafono."],
["Posti nel convoglio! Carburante, cibo, calore! Il prezzo è tutto quello che avete. E ricordate, il convoglio non si ferma mai!", "Si chiama Deacon. La gente lancia ai suoi uomini fedi nuziali, chiavi della macchina e pistole. Alcuni hanno un posto. Quasi tutti, niente."],
["Tu hai trecentoquaranta dollari. Deacon ti ride in faccia. Il convoglio va avanti."],
["Giorno quattordici. Da qualche parte in Louisiana, lo scooter tossisce, trema, e muore. Vuoto. Lo spingi per un chilometro e mezzo, poi lo lasci sul bordo della strada con altri trecento veicoli morti."],
["Ora cammini. Trenta chilometri al giorno, se ti va bene. E la notte ne fa cento."],
["Prima arriva il freddo. Brina sui guardrail. Poi Benny comincia a respirare male. Uno spruzzo. Un altro. Guardi il contatore. Cinquantotto."],
["La terza notte senza dormire, Benny si siede sull'asfalto.", "Non ce la faccio. Non riesco più a camminare.", "Dietro di voi, l'ultima luce arancione scivola via dalla strada. Il buio è così vicino che lo senti. Gli allarmi delle auto si spengono, uno a uno, mentre il freddo uccide le batterie."],
["E poi, dal buio, una luce. Una torcia. Qualcuno sta uscendo dalla notte. Verso di te. È impossibile. Nessuno torna dalla notte."],
["Un vecchio con la barba piena di brina. Un cane ai suoi piedi. Guarda Benny. Poi guarda te. E dice l'ultima cosa che ti aspetti di sentire.", "Non andare a est, ragazzo. A est muoiono tutti."],
["Chi è? Cosa ha visto nel buio? E perché la voce di tua madre è appena uscita dalla radio che porta alla cintura? Lo scopri nell'episodio due. Iscriviti, così la notte non ti prende senza di lui."],
]
E0 = [
["Stamattina il sole è sorto. Poi è tornato giù."],
["La Terra ha appena smesso di girare."],
["Gli oceani scivolano verso i poli. I giorni durano quaranta ore. Poi per sempre."],
["La notte si avvicina da ovest. La notte durerà sei mesi."],
["E il tramonto si muove alla velocità di un passo. Cammina, e vivi. Fermati, e la notte ti prende."],
["Prendi Benny. Cammina verso est. Non aspettarmi!"],
["Il convoglio non si ferma mai!"],
["A tuo fratello restano cinquantotto respiri. La notte è a due chilometri da te."],
["E poi qualcuno esce dal buio."],
["Non andare a est, ragazzo. A est muoiono tutti."],
["La Terra ha smesso di girare. L'episodio uno è già sul canale."],
]
for d, IT in (("e1", E1), ("e0", E0)):
    en = json.load(open(f"{d}/segs.json")); assert len(en) == len(IT), d
    segs = []; paras = []
    for p, (e, t) in enumerate(zip(en, IT)):
        assert len(e) == len(t), (d, p)
        for (spk, _), txt in zip(e, t): segs.append({"p": p, "spk": spk, "text": txt})
        paras.append(" ".join(t))
    json.dump(segs, open(f"{d}/it/segs_it.json", "w"), ensure_ascii=False, indent=0)
    json.dump(paras, open(f"{d}/it/paras_it.json", "w"), ensure_ascii=False)
    print(d, len(paras), sum(len(x.split()) for x in paras), "words")
