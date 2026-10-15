export const COMPANY_INFO = {
  name: "Naresh & Naresh Syndicate",
  shortName: "Naresh Syndicate",
  tagline: "Industrial Sewing Machines & Garment Equipment Specialists",
  address: "Near Usha Theatre, Tirupur, Tamil Nadu, India",
  phone: "+91 99429 15099",
  email: "Mail@nareshsyndicate.com",
  workingHours: "Monday – Saturday: 9:00 AM – 8:00 PM",
  experienceYears: "25+",
  location: "Tirupur, India"
};

export const PRODUCT_CATEGORIES = [
  {
    id: "sewing-machines",
    name: "Sewing Machines",
    description: "High-speed industrial lockstitch, overlock, flatlock, and automated special purpose sewing machines.",
    image: "/assets/products/singer-machine.jpg",
    itemCount: "14+ Models"
  },
  {
    id: "ironing-equipments",
    name: "Ironing & Finishing",
    description: "Vacuum ironing tables, high-pressure steam generators, stain removers, and oil-fired industrial boilers.",
    image: "/assets/hero/ironings.jpg",
    itemCount: "4 Core Systems"
  },
  {
    id: "furnitures",
    name: "Industrial Furnitures",
    description: "Heavy-duty factory cutting tables, operator ergonomic chairs, storage racks, and conveyor workstations.",
    image: "/assets/hero/furnitures.jpg",
    itemCount: "Custom Fabrications"
  },
  {
    id: "other-machineries",
    name: "Other Machineries",
    description: "Needle detectors, fusing presses, thread trimming, smocking, and cone winding solutions.",
    image: "/assets/products/needle-detector.jpg",
    itemCount: "Full Range"
  }
];

export const PRODUCTS = [
  {
    id: "lock-stitch-machine",
    name: "Lock Stitch Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/singer-machine.jpg",
    description: "High-speed direct drive single needle lockstitch machine with automatic thread trimmer and responsive needle positioning for woven and knitted garments.",
    featured: true,
    specs: ["Direct Drive Motor", "Automatic Trimmer", "Energy Efficient", "Precision Stitching"]
  },
  {
    id: "overlock-machine",
    name: "Overlock Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/overlock-machine.jpg",
    description: "High-speed 3/4/5 thread industrial overlock sewing machine engineered for clean edging and durable seam joining on stretchable knits.",
    featured: true,
    specs: ["High Speed 7000 RPM", "Automatic Lubrication", "Differential Feed Ratio", "Smooth Edge Finish"]
  },
  {
    id: "flatlock-machine",
    name: "Flatlock Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/flatlock-machine.jpg",
    description: "Interlock / cylinder-bed flatlock machine designed for bottom hemming, collar stitching, and decorative flat seam manufacturing.",
    featured: true,
    specs: ["Cylinder Bed Design", "Top & Bottom Coverstitch", "Vibration Free", "Soft Seam Elasticity"]
  },
  {
    id: "placket-machine",
    name: "Placket Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/placket-machine.jpg",
    description: "Specialized automatic polo t-shirt placket setting workstation ensuring laser-aligned precision and uniform placket creasing.",
    featured: false,
    specs: ["Polo Shirt Placket", "Laser Positioning", "Consistent Alignment", "High Productivity"]
  },
  {
    id: "bartacking-machine",
    name: "Bartacking Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/bartacking-machine.jpg",
    description: "Electronic programmable bartacking machine for pocket reinforcement, belt loops, and heavy stress-point stitching on denim and workwear.",
    featured: true,
    specs: ["Computerized Patterning", "Reinforced Tacks", "Quick Clamp Change", "Low Thread Tension Breakage"]
  },
  {
    id: "electronic-hole-machine",
    name: "Electronic Hole Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/electronic-hole-machine.jpg",
    description: "Microcomputer-controlled buttonhole sewing machine with electronic cutter and programmable buttonhole shape profiles.",
    featured: false,
    specs: ["Digital Stitch Selection", "Multi-Cut Knife System", "Clean Finished Edges", "Touch Panel Control"]
  },
  {
    id: "snap-attaching-machine",
    name: "Snap Attaching Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/snap-attaching-machine.jpg",
    description: "Pneumatic/electric snap fastener attaching machine for snap buttons, eyelets, rivets, and metal hardware on kidswear and jackets.",
    featured: false,
    specs: ["Safety Laser Guard", "Precise Hardware Feed", "Pneumatic Clamping", "High Cycle Rate"]
  },
  {
    id: "needle-detector",
    name: "Needle Detector",
    category: "other-machineries",
    categoryName: "Quality Assurance",
    image: "/assets/products/needle-detector.jpg",
    description: "Conveyor type high-sensitivity magnetic needle detection system complying with international garment export quality inspection standards.",
    featured: true,
    specs: ["High Sensitivity Detection", "Auto Reverse Conveyor", "Export Compliance Standard", "Counter & Alarm"]
  },
  {
    id: "fusing-machine",
    name: "Fusing Machine",
    category: "ironing-equipments",
    categoryName: "Finishing Equipment",
    image: "/assets/products/fusing-machine.jpg",
    description: "Continuous rotary belt fusing press machine providing uniform temperature control and pneumatic pressure for collar and cuff interlinings.",
    featured: false,
    specs: ["Continuous Belt Feed", "Precision Temperature PID", "Pneumatic Pressure Rollers", "Teflon Coated Belts"]
  },
  {
    id: "thread-trimming-machine",
    name: "Thread Trimming Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/thread-trimming-machine.jpg",
    description: "Industrial suction-based automatic thread end trimmer for fast cleanup of finished garments without fabric damage.",
    featured: false,
    specs: ["Suction Cleaning Head", "Blade Safety Guard", "Adjustable Vacuum Power", "Reduces Finishing Time"]
  },
  {
    id: "stitch-machine",
    name: "Stitch Machine",
    category: "sewing-machines",
    categoryName: "Sewing Machines",
    image: "/assets/products/stitch-machine.jpg",
    description: "Heavy duty specialty stitch machine for tailoring, edge binding, and continuous fabric seam joining.",
    featured: false,
    specs: ["Heavy Duty Drive", "Smooth Feeding", "Adjustable Stitch Pitch", "Durable Gearbox"]
  },
  {
    id: "rib-cutting-machine",
    name: "Rib Cutting Machine",
    category: "sewing-machines",
    categoryName: "Cutting & Preparation",
    image: "/assets/products/rib-cutting-machine.jpg",
    description: "Automatic fabric strip and rib tape cutting machine with adjustable width guides and rotary circular blade.",
    featured: false,
    specs: ["Adjustable Tape Width", "Rotary Circular Blade", "Smooth Strip Guiding", "Uniform Strip Tension"]
  },
  {
    id: "smocking-machine",
    name: "Smocking Machine",
    category: "sewing-machines",
    categoryName: "Specialty Sewing",
    image: "/assets/products/smocking-machine.jpg",
    description: "Multi-needle elastic smocking and shirring machine for ornamental gathers, kidswear bodices, and decorative waistbands.",
    featured: false,
    specs: ["Multi-Needle Configuration", "Elastic Shirring Feed", "Consistent Pleats", "High Speed Loopers"]
  },
  {
    id: "cone-winding-machine",
    name: "Cone Winding Machine",
    category: "other-machineries",
    categoryName: "Yarn & Thread Equipment",
    image: "/assets/products/cone-winding-machine.jpg",
    description: "High speed thread and yarn cone winder with electronic length measurement and uniform bobbin winding tension.",
    featured: false,
    specs: ["Uniform Tensioning", "Electronic Length Stop", "Individual Spindle Control", "Quiet Operation"]
  }
];

export const BRAND_PARTNERS = [
  { id: 1, name: "Partner Brand 1", logo: "/assets/brands/brand-1.jpg" },
  { id: 2, name: "Partner Brand 2", logo: "/assets/brands/brand-2.jpg" },
  { id: 3, name: "Partner Brand 3", logo: "/assets/brands/brand-3.jpg" },
  { id: 4, name: "Partner Brand 4", logo: "/assets/brands/brand-4.jpg" },
  { id: 5, name: "Partner Brand 5", logo: "/assets/brands/brand-5.jpg" }
];

export const HERO_SLIDES = [
  {
    id: "hero-1",
    tagline: "INDUSTRIAL GARMENT MACHINERY",
    title: "Precision Engineering for High-Volume Apparel Production",
    description: "Naresh & Naresh Syndicate is Tirupur's trusted source for world-class industrial sewing machines, automated garment workstations, and finishing systems.",
    image: "/assets/hero/slide-1.jpg",
    primaryCta: "Explore Machinery",
    secondaryCta: "Enquire Now"
  },
  {
    id: "hero-2",
    tagline: "IRONING & STEAM SYSTEMS",
    title: "Commercial Vacuum Ironing Tables & Steam Generators",
    description: "Industrial finishing infrastructure that guarantees wrinkle-free garment presentation, energy conservation, and maximum operator ergonomics.",
    image: "/assets/hero/ironings.jpg",
    primaryCta: "View Ironing Systems",
    secondaryCta: "Request Quote"
  },
  {
    id: "hero-3",
    tagline: "FACTORY INFRASTRUCTURE",
    title: "Heavy-Duty Cutting Tables & Industrial Factory Furnitures",
    description: "Purpose-built apparel factory floor infrastructure crafted to withstand heavy manufacturing cycles with long-term reliability.",
    image: "/assets/hero/furnitures.jpg",
    primaryCta: "Explore Furniture",
    secondaryCta: "Contact Us"
  }
];
