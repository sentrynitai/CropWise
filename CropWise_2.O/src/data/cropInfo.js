
const cropInfo = {
  rice: {
    name: "Rice",
    category: "Cereal crop",
    icon: "🌾",
    description:
      "Rice is a major food crop grown in a variety of agricultural environments.",

    soil:
      "Clay and clay-loam soils with good water retention are suitable.",

    ph:
      "5.5–6.5 (TNAU rice cultivation guidance).",

    water:
      "Requires careful water management. ICAR-CIWA guidance describes maintaining 3–5 cm water between flowering and the milk stage.",

    season:
      "Kharif is a major rice-growing season in India. Local planting dates depend on variety and district.",

    farmerTip:
      "Pay attention to field drainage, soil testing and locally recommended rice varieties.",

    sources: [
      {
        name: "TNAU Rice Cultivation Guide",
        url: "https://agritech.tnau.ac.in/expert_system/paddy/cultivationpractices1.html"
      },
      {
        name: "ICAR Crop Production",
        url: "https://ciwa.icar.gov.in/gks/crop-production"
      }
    ]
  },

  jute: {
    name: "Jute",
    category: "Fibre crop",
    icon: "🌿",
    description:
      "Jute is an important natural fibre crop cultivated in parts of eastern India.",

    soil:
      "Alluvial sandy-loam and clay-loam soils are suitable.",

    ph:
      "Use local soil-test recommendations.",

    water:
      "Water availability is important for crop growth and fibre retting. Waterlogging tolerance differs between jute types.",

    season:
      "Planting calendar should follow the local district agricultural advisory.",

    farmerTip:
      "Identify the jute variety and plan for suitable water availability during fibre extraction.",

    sources: [
      {
        name: "TNAU Jute Cultivation Guide",
        url: "https://www.agritech.tnau.ac.in/agriculture/agri_cropproduction_fibre_jute.html"
      }
    ]
  },

  maize: {
    name: "Maize",
    category: "Cereal crop",
    icon: "🌽",
    description:
      "Maize is a cereal crop used for food, animal feed and industrial applications.",

    soil:
      "Check soil texture, drainage and fertility before selecting a variety.",

    ph:
      "Follow soil-test-based recommendations.",

    water:
      "Water requirements depend on the growing season and crop growth stage.",

    season:
      "Kharif and Rabi cultivation are both practised in different Indian regions.",

    farmerTip:
      "Use quality seeds and soil-test-based nutrient management.",

    sources: [
      {
        name: "TNAU Maize Production Guide",
        url: "https://agritech.tnau.ac.in/CropProduction/Millets/millets_maize.html"
      },
      {
        name: "ICAR Agricultural Cropping Calendar",
        url: "https://www.icar.gov.in/sites/default/files/Circulars/India_BRICS_Agriculture_Report.pdf"
      }
    ]
  },

  cotton: {
    name: "Cotton",
    category: "Fibre crop",
    icon: "☁️",
    description:
      "Cotton is an important commercial fibre crop.",

    soil:
      "Select soil and varieties according to regional agricultural recommendations.",

    ph:
      "Check the soil test and locally recommended range.",

    water:
      "Water management is important, particularly during flowering and boll development.",

    season:
      "Sowing time is region-specific and generally coordinated with monsoon conditions.",

    farmerTip:
      "Select locally suitable varieties and follow current integrated pest-management advice.",

    sources: [
      {
        name: "ICAR Kharif Agro-Advisory",
        url: "https://icar.gov.in/sites/default/files/2025-10/ICAR-En-Kharif-Agro-Advisories-for-Farmers-2025.pdf"
      }
    ]
  },

  banana: {
    name: "Banana",
    category: "Fruit crop",
    icon: "🍌",
    description:
      "Banana is a tropical fruit crop requiring warm conditions and appropriate moisture.",

    soil:
      "Deep, fertile, well-drained loamy soil is preferred.",

    ph:
      "6.0–7.5 (TNAU cultivation guidance).",

    water:
      "Requires adequate and regular soil moisture. Good drainage is important.",

    season:
      "Planting season varies according to variety and regional conditions.",

    farmerTip:
      "Choose a locally adapted variety and avoid poorly drained fields.",

    sources: [
      {
        name: "TNAU Banana Cultivation Guide",
        url: "https://agritech.tnau.ac.in/expert_system/banana/cultivation.html"
      }
    ]
  },

  chickpea: {
    name: "Chickpea",
    category: "Pulse crop",
    icon: "🫘",
    description:
      "Chickpea is an important pulse crop and is commonly cultivated during the Rabi season in the Indo-Gangetic region.",

    soil:
      "Confirm soil suitability using local pulse-production recommendations.",

    ph:
      "Check soil-test results.",

    water:
      "Irrigation requirements depend on soil moisture, variety and seasonal rainfall.",

    season:
      "Rabi season; local sowing window varies.",

    farmerTip:
      "Use locally recommended varieties and avoid excessive irrigation.",

    sources: [
      {
        name: "ICAR Agricultural Cropping Calendar",
        url: "https://www.icar.gov.in/sites/default/files/Circulars/India_BRICS_Agriculture_Report.pdf"
      }
    ]
  },

  lentil: {
    name: "Lentil",
    category: "Pulse crop",
    icon: "🫘",
    description:
      "Lentil is an important Rabi-season pulse crop.",

    soil:
      "Follow region-specific soil and variety recommendations.",

    ph:
      "Use a field soil test before cultivation.",

    water:
      "Water management depends on soil moisture and seasonal rainfall.",

    season:
      "Rabi season in the Indo-Gangetic region.",

    farmerTip:
      "Choose a suitable local variety and avoid waterlogging.",

    sources: [
      {
        name: "ICAR Agricultural Cropping Calendar",
        url: "https://www.icar.gov.in/sites/default/files/Circulars/India_BRICS_Agriculture_Report.pdf"
      }
    ]
  }
};

export default cropInfo;
