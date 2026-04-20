import { BookIcon, LightbulbIcon } from "../../icons";

export function HelpPanel() {
  return (
    <div
      style={{
        marginBottom: 20,
        padding: 20,
        background: "#f0f9ff",
        borderRadius: 12,
        border: "2px solid #3b82f6",
      }}
    >
      <h3
        style={{
          marginTop: 0,
          color: "#1e40af",
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        <BookIcon /> <span>Teorijska osnova i formule (SMB)</span>
      </h3>

      {/* 1) HISTOGRAM */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          1) Histogram i empirijska raspodjela
        </h4>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Histogram je grafički prikaz <strong>empirijske raspodjele</strong>,
          tj. onoga što se stvarno desilo u simulaciji. Ideja je jednostavna:
          uzmemo sve rezultate (npr. sume bacanja) i podijelimo osu na{" "}
          <strong>binove</strong> (intervale), pa prebrojimo koliko vrijednosti
          upadne u svaki bin. Visina stupca zato predstavlja{" "}
          <strong>frekvenciju</strong> (broj pojavljivanja) za taj interval.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Pošto su sume kockica <strong>diskretne (cijeli brojevi)</strong>, kod
          pravljenja histograma je važno da binovi budu podešeni tako da
          obuhvate cijele vrijednosti – u suprotnom se mogu pojaviti binovi koji
          su numerički validni, ali ne sadrže nijednu cijelu sumu (i zato imaju
          0). U ovoj implementaciji binovi se računaju iz podataka, ali se za
          diskretne sume koriste <strong>grupisani binovi</strong> kako ne bi
          bilo "rupa" i kako mali uzorci (npr. n=3) ne bi napravili previše
          praznih stupaca.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Broj binova se bira prema jednostavnom pravilu koje često daje dobar
          balans između detalja i čitljivosti:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 6 }}>k ≈ √n</div>

        <p style={{ margin: "8px 0 0", lineHeight: 1.75 }}>
          gdje je <strong>n</strong> broj bacanja (veličina uzorka). Kada n
          raste, histogram postaje stabilniji i sve više liči na "pravu"
          raspodjelu.
        </p>
      </div>

      {/* 2) CENTRALNA TENDENCIJA */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          2) Srednja vrijednost i očekivanje
        </h4>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Najvažnija mjera centralne tendencije je{" "}
          <strong>aritmetička sredina</strong> (prosjek). Ona se računa kao suma
          svih rezultata podijeljena sa brojem rezultata:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          x̄ = (Σ xᵢ) / n
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Kod kockica postoji i <strong>teorijska očekivana vrijednost</strong>.
          Za jednu poštenu kocku srednja vrijednost je 3.5, pa za zbir k
          kockica:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>μ = k × 3.5</div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          U simulaciji, empirijski prosjek x̄ treba da se približava μ kako broj
          bacanja raste. To je jedna od najjednostavnijih demonstracija Zakona
          velikih brojeva.
        </p>
      </div>

      {/* 3) MJERE RASIPANJA */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          3) Varijansa, SD i koeficijent varijacije (rasipanje)
        </h4>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Pored prosjeka, bitno je znati i{" "}
          <strong>koliko su podaci raspršeni</strong>. Ako su rezultati jako
          "razbacani" oko prosjeka, histogram će biti širi; ako su
          koncentrisani, histogram je uži. Osnovna mjera rasipanja je{" "}
          <strong>varijansa uzorka</strong>:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          s² = Σ(xᵢ − x̄)² / (n − 1)
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Koristi se <strong>n−1</strong> jer procjenjujemo varijansu populacije
          na osnovu uzorka (stepeni slobode). Pošto je varijansa u "kvadratnim
          jedinicama", često koristimo standardnu devijaciju:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          SD = s = √s²
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Standardna devijacija je u istoj jedinici kao i podaci (ovdje "suma"),
          pa je intuitivnija. Za poređenje rasipanja između različitih skupova
          često koristimo <strong>koeficijent varijacije</strong>:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          CV = (SD / x̄) × 100%
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          CV daje rasipanje u procentima u odnosu na prosjek, pa je zgodan kada
          porediš više scenarija.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Za kockice možemo izračunati i <strong>teorijsku SD</strong>.
          Varijansa jedne poštene kocke (1..6) je 35/12, pa za zbir k nezavisnih
          kockica:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          σ = √(k × 35 / 12)
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Razlika <strong>|SD − σ|</strong> pokazuje koliko je simulacija "blizu
          teorije". Kako n raste, očekuje se da SD konvergira prema σ.
        </p>
      </div>

      {/* 4) SE i CI */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          4) Standardna greška i interval povjerenja (statističko zaključivanje)
        </h4>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          Bitna poruka statističkog zaključivanja je:{" "}
          <strong>
            prosjek iz uzorka nije "savršena istina", nego procjena
          </strong>
          . Koliko je ta procjena pouzdana? To mjerimo{" "}
          <strong>standardnom greškom</strong>:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          SE = SD / √n
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Kada povećavaš n, u nazivniku raste √n, pa SE opada. To znači da je
          prosjek stabilniji i manje "skače" od simulacije do simulacije.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Iz SE dobijamo i <strong>95% interval povjerenja</strong> za srednju
          vrijednost (aproksimacija za veći uzorak):
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          95% CI = x̄ ± 1.96 × SE
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Tumačenje: kada bismo ponovili eksperiment mnogo puta, oko 95% takvih
          intervala bi "pokrilo" pravu srednju vrijednost populacije. Praktično:{" "}
          <strong>veći n → uži CI</strong> → pouzdanija procjena.
        </p>
      </div>

      {/* 5) LLN, CLT, Monte Carlo */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          5) Zakon velikih brojeva, CLT i Monte Carlo
        </h4>

        <div
          style={{
            fontSize: 14,
            lineHeight: 1.75,
            display: "grid",
            gap: 10,
          }}
        >
          <div>
            <strong>Zakon velikih brojeva:</strong> Kako n raste, empirijska
            srednja vrijednost x̄ konvergira ka teorijskoj očekivanoj vrijednosti
            μ. U ovom zadatku to znači da prosjek suma teži μ = k×3.5.
          </div>

          <div>
            <strong>Centralna granična teorema (CLT):</strong> Kada sabiraš više
            nezavisnih slučajnih varijabli, zbir (a naročito prosjek) teži
            normalnoj raspodjeli. Zato za 5 kockica histogram sume sa većim n
            postaje sve "zvonastiji" i simetričniji.
          </div>

          <div>
            <strong>Monte Carlo simulacija:</strong> Umjesto da sve izračunamo
            analitički, mi simuliramo mnogo bacanja i posmatramo relativne
            frekvencije. Sa većim brojem simulacija, empirijski rezultat se
            približava teoriji.
          </div>
        </div>
      </div>
      {/* 6) STEPENI SLOBODE I Z-VRIJEDNOST */}
      <div style={{ marginBottom: 18 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8 }}>
          6) Stepeni slobode (n − 1) i z-vrijednost 1.96
        </h4>

        <p style={{ margin: 0, lineHeight: 1.75 }}>
          U formulama za varijansu uzorka pojavljuje se <strong>n − 1</strong>,
          a ne n. Razlog za to je što se srednja vrijednost x̄ računa iz istih
          podataka koje kasnije koristimo za mjerenje rasipanja. Kada izračunamo
          x̄, gubimo jednu nezavisnu informaciju — zato govorimo o{" "}
          <strong>stepenima slobode</strong>.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Intuitivno: ako znamo n−1 odstupanja od srednje vrijednosti,
          posljednje odstupanje je automatski određeno tako da zbir svih
          odstupanja bude 0. Zbog toga samo n−1 vrijednosti mogu slobodno
          varirati. Korištenje n−1 umjesto n daje{" "}
          <strong>nepristrasnu procjenu</strong> varijanse populacije.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Ovo je poznato kao <strong>Besselova korekcija</strong> i standardna
          je praksa u statistici kada radimo sa uzorkom, a ne sa kompletnom
          populacijom.
        </p>

        <p style={{ margin: "14px 0 0", lineHeight: 1.75 }}>
          Drugi važan broj koji se pojavljuje u ovom zadatku je{" "}
          <strong>1.96</strong>, koji se koristi u formuli za 95% interval
          povjerenja:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          95% CI = x̄ ± 1.96 × SE
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Broj 1.96 je <strong>kritična z-vrijednost</strong> standardne
          normalne raspodjele. Ona označava granicu ispod koje se nalazi
          približno 95% vjerovatnoće:
        </p>

        <div style={{ fontFamily: "monospace", marginTop: 8 }}>
          P(−1.96 ≤ Z ≤ 1.96) ≈ 0.95
        </div>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Drugim riječima, ako je raspodjela srednje vrijednosti približno
          normalna (što je opravdano za veći n zahvaljujući Centralnoj graničnoj
          teoremi), tada je interval x̄ ± 1.96×SE interval koji sa 95%
          pouzdanosti sadrži pravu srednju vrijednost populacije.
        </p>

        <p style={{ margin: "10px 0 0", lineHeight: 1.75 }}>
          Za manje uzorke se umjesto z-vrijednosti koristi{" "}
          <strong>Studentova t-raspodjela</strong>, ali za velike uzorke (n ≳
          30) razlika između t i z je zanemariva, pa je aproksimacija sa 1.96
          potpuno prihvatljiva.
        </p>
      </div>

      <div
        style={{
          padding: 12,
          background: "#dbeafe",
          borderRadius: 8,
          fontSize: 13,
        }}
      >
        <strong
          style={{ display: "inline-flex", gap: 8, alignItems: "center" }}
        >
          <LightbulbIcon /> Savjet:
        </strong>
        Probaj n=20 pa n=500: vidjećeš da prosjek ide prema μ, SD ide prema σ,
        |SD−σ| opada, SE opada, a 95% CI postaje uži. To je kompletna priča:
        <strong> empirija → mjere → zaključivanje</strong>.
      </div>
    </div>
  );
}
