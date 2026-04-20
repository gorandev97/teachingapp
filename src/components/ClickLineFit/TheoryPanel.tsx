import { BookIcon, LightbulbIcon } from "../../icons";

export function TheoryPanel() {
  return (
    <div
      style={{
        flex: 1,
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
          fontSize: 18,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        <BookIcon /> <span>Teorija: Linearna Regresija</span>
      </h3>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
          Šta je linearna regresija?
        </h4>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
          Linearna regresija je metoda za nalaženje{" "}
          <strong>najbolje prave linije</strong> koja prolazi kroz skup tačaka.
          U ovom slučaju, prava mora proći kroz ishodište (0,0), pa ima oblik{" "}
          <strong>y = mx</strong> gdje je m nagib (slope).
        </p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
          Metoda najmanjih kvadrata (Least Squares)
        </h4>
        <p
          style={{
            margin: 0,
            lineHeight: 1.6,
            fontSize: 14,
            marginBottom: 8,
          }}
        >
          Cilj je minimizirati{" "}
          <strong>sumu kvadrata vertikalnih odstojanja</strong> između tačaka i
          prave. Greška za jednu tačku (xᵢ, yᵢ) je: eᵢ = yᵢ - mxᵢ
        </p>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
          Ukupna greška (suma kvadrata): <strong>S = Σ(yᵢ - mxᵢ)²</strong>
        </p>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
          Formula za nagib m
        </h4>
        <div
          style={{
            background: "#dbeafe",
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
          }}
        >
          <p
            style={{
              margin: 0,
              fontWeight: 600,
              fontSize: 16,
              textAlign: "center",
            }}
          >
            m = Σ(xᵢyᵢ) / Σ(xᵢ²)
          </p>
        </div>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>Gdje je:</p>
        <ul
          style={{
            marginTop: 6,
            marginBottom: 0,
            lineHeight: 1.6,
            fontSize: 14,
          }}
        >
          <li>
            <strong>Σ(xᵢyᵢ)</strong> = suma proizvoda x i y koordinata svake
            tačke
          </li>
          <li>
            <strong>Σ(xᵢ²)</strong> = suma kvadrata x koordinata svake tačke
          </li>
        </ul>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
          Statistički pokazatelji:
        </h4>
        <div
          style={{
            display: "grid",
            gap: 10,
            fontSize: 14,
            lineHeight: 1.6,
          }}
        >
          <div>
            <strong>sumXX (Σx²):</strong> Suma kvadrata x koordinata. Mjeri
            raspršenost x vrijednosti.
          </div>
          <div>
            <strong>sumXY (Σxy):</strong> Suma proizvoda x i y koordinata. Mjeri
            kovarijaciju između x i y.
          </div>
          <div>
            <strong>m (Nagib):</strong> Nagib prave. Pokazuje za koliko se y
            mijenja kada se x poveća za 1. Ako je m = 0, prava je horizontalna.
            Ako je m &gt; 0, raste; m &lt; 0, opada.
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h4 style={{ color: "#1e40af", marginBottom: 8, fontSize: 15 }}>
          Kako se koristi minimizacija?
        </h4>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
          Da pronađemo najbolji m, deriviramo S po m i izjednačimo sa 0:
        </p>
        <p style={{ margin: "8px 0", lineHeight: 1.6, fontSize: 14 }}>
          <strong>dS/dm = -2Σ(xᵢ(yᵢ - mxᵢ)) = 0</strong>
        </p>
        <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14 }}>
          Rješavajući za m dobijamo formulu:{" "}
          <strong>m = Σ(xᵢyᵢ) / Σ(xᵢ²)</strong>
        </p>
      </div>

      <div
        style={{
          padding: 12,
          background: "#dbeafe",
          borderRadius: 8,
          fontSize: 13,
          lineHeight: 1.5,
        }}
      >
        <strong
          style={{ display: "inline-flex", gap: 8, alignItems: "center" }}
        >
          <LightbulbIcon /> Probaj:
        </strong>{" "}
        Dodaj tačke i gledaj kako se m mijenja. Tačke bliže liniji y=mx će imati
        m sličan omjeru y/x. Udaljenije tačke utiču manje zbog minimizacije
        kvadrata odstojanja.
      </div>
    </div>
  );
}
