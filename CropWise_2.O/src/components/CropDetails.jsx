
import cropInfo from "../data/cropInfo";

function formatCropName(crop) {
  return String(crop || "Unknown crop")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function CropDetails({ recommendations = [] }) {
  if (!Array.isArray(recommendations) || recommendations.length === 0) {
    return null;
  }

  return (
    <section className="crop-guides">
      <div className="section-heading">
        <div>
          <h2>🌱 Crop Information & Growing Guide</h2>
          <p>
            Explore growing conditions for your recommended crops.
          </p>
        </div>
      </div>

      <div className="crop-guide-grid">

        {recommendations.slice(0, 3).map((item, index) => {

          const cropKey = String(item.crop || "")
            .toLowerCase()
            .trim();

          const info = cropInfo[cropKey];

          const score = Number(item.model_score_percent);

          return (
            <article className="crop-guide-card" key={cropKey || index}>

              <div className="crop-guide-top">
                <span className="crop-guide-rank">
                  Recommendation #{index + 1}
                </span>

                {Number.isFinite(score) && (
                  <span className="crop-guide-score">
                    {score.toFixed(2)}%
                  </span>
                )}
              </div>

              <h3>
                {info?.icon || "🌱"}{" "}
                {info?.name || formatCropName(item.crop)}
              </h3>

              <span className="crop-guide-category">
                {info?.category || "Recommended crop"}
              </span>

              {info ? (
                <>
                  <p className="crop-guide-description">
                    {info.description}
                  </p>

                  <div className="crop-guide-fields">

                    <div className="crop-guide-field">
                      <h4>🪴 Suitable Soil</h4>
                      <p>{info.soil}</p>
                    </div>

                    <div className="crop-guide-field">
                      <h4>🧪 Soil pH</h4>
                      <p>{info.ph}</p>
                    </div>

                    <div className="crop-guide-field">
                      <h4>💧 Water Requirements</h4>
                      <p>{info.water}</p>
                    </div>

                    <div className="crop-guide-field">
                      <h4>📅 Growing Season</h4>
                      <p>{info.season}</p>
                    </div>

                  </div>

                  <div className="crop-guide-tip">
                    <strong>Farmer Tip</strong>
                    <p>{info.farmerTip}</p>
                  </div>

                  <div className="crop-guide-sources">
                    <strong>Reference Sources</strong>

                    {info.sources.map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {source.name} ↗
                      </a>
                    ))}
                  </div>
                </>
              ) : (
                <div className="crop-guide-fallback">
                  <p>
                    A verified growing guide for this crop
                    has not been added to CropWise yet.
                  </p>

                  <p>
                    Consult your local Krishi Vigyan Kendra
                    or agricultural extension office for
                    variety-specific cultivation guidance.
                  </p>
                </div>
              )}

            </article>
          );
        })}

      </div>

      <p className="crop-guide-disclaimer">
        Note: Model scores indicate the model's ranking, not
        guaranteed crop suitability. Growing guidance should
        be validated against local agricultural conditions,
        soil tests and recommended varieties.
      </p>

    </section>
  );
}

export default CropDetails;
