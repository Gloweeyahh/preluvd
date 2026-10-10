"use client";

import { useState } from "react";

type Tab = "Popular" | "New" | "Sold Out";

type Listing = {
  id: number;
  title: string;
  price: string;
  condition: string;
  seller: string;
  cat: string;
  img: string;
  tag: "Popular" | "New";
  sold: boolean;
};

const TABS: Tab[] = ["Popular", "New", "Sold Out"];

const CATS = [
  { id: "all", label: "All", icon: "✦" },
  { id: "clothes", label: "Clothes", icon: "👗" },
  { id: "bags", label: "Bags", icon: "👜" },
  { id: "shoes", label: "Shoes", icon: "👟" },
  { id: "trinkets", label: "Trinkets", icon: "💎" },
];

const LISTINGS: Listing[] = [
  {
    id: 1,
    title: "Satin Slip Dress",
    price: "₦3,800",
    condition: "Like New",
    seller: "@rosette_ng",
    cat: "clothes",
    img: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&q=80",
    tag: "Popular",
    sold: false,
  },
  {
    id: 2,
    title: "Mini Bamboo Bag",
    price: "₦5,200",
    condition: "New",
    seller: "@thrifthaus",
    cat: "bags",
    img: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80",
    tag: "New",
    sold: false,
  },
  {
    id: 3,
    title: "Y2K Platform Mules",
    price: "₦6,000",
    condition: "Good",
    seller: "@shoequeenng",
    cat: "shoes",
    img: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&q=80",
    tag: "Popular",
    sold: true,
  },
  {
    id: 4,
    title: "Pearl Hair Clip Set",
    price: "₦900",
    condition: "New",
    seller: "@glimmerhaus",
    cat: "trinkets",
    img: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400&q=80",
    tag: "New",
    sold: false,
  },
  {
    id: 5,
    title: "Velvet Corset Top",
    price: "₦2,500",
    condition: "Like New",
    seller: "@rosette_ng",
    cat: "clothes",
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&q=80",
    tag: "Popular",
    sold: false,
  },
  {
    id: 6,
    title: "Clear Shoulder Bag",
    price: "₦4,100",
    condition: "Good",
    seller: "@thrifthaus",
    cat: "bags",
    img: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80",
    tag: "New",
    sold: true,
  },
  {
    id: 7,
    title: "Rhinestone Kitten Heels",
    price: "₦7,500",
    condition: "Like New",
    seller: "@shoequeenng",
    cat: "shoes",
    img: "https://images.unsplash.com/photo-1596703263926-eb0762ee17e4?w=400&q=80",
    tag: "Popular",
    sold: false,
  },
  {
    id: 8,
    title: "Gold Charm Bracelet",
    price: "₦1,200",
    condition: "New",
    seller: "@glimmerhaus",
    cat: "trinkets",
    img: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&q=80",
    tag: "New",
    sold: false,
  },
];

const BANNERS = [
  {
    id: 1,
    eyebrow: "Fresh Drop ✦",
    title: "New arrivals\nthis week",
    sub: "Curated pieces just for you",
    cta: "Shop Now",
    bg: "linear-gradient(135deg, #f8c9d8 0%, #e58aa8 45%, #d75d87 100%)",
    emoji: "👜",
  },
  {
    id: 2,
    eyebrow: "Seller Spotlight ✦",
    title: "From\n@rosette_ng",
    sub: "10 new listings added today",
    cta: "View Shop",
    bg: "linear-gradient(135deg, #fbe7ee 0%, #f4bfd0 48%, #df9db1 100%)",
    emoji: "👗",
  },
  {
    id: 3,
    eyebrow: "Girlies Deal ✦",
    title: "Under\n₦2,000",
    sub: "Cute pieces that won't break the bank",
    cta: "Browse",
    bg: "linear-gradient(135deg, #fce8f4 0%, #f4cfe0 42%, #d9a8c4 100%)",
    emoji: "💎",
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Popular");
  const [activeCat, setActiveCat] = useState("all");
  const [wishlist, setWishlist] = useState<number[]>([1, 4]);
  const [addedIds, setAddedIds] = useState<number[]>([2]);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [navScreen, setNavScreen] = useState("home");
  const [searchVal, setSearchVal] = useState("");

  const toggleWish = (id: number) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const toggleAdded = (id: number) => {
    setAddedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const visible = LISTINGS.filter((listing) => {
    const catMatch = activeCat === "all" || listing.cat === activeCat;
    const tabMatch =
      activeTab === "Popular"
        ? listing.tag === "Popular" && !listing.sold
        : activeTab === "New"
          ? listing.tag === "New" && !listing.sold
          : listing.sold;
    const searchMatch =
      searchVal === "" ||
      listing.title.toLowerCase().includes(searchVal.toLowerCase());

    return catMatch && tabMatch && searchMatch;
  });

  const banner = BANNERS[bannerIdx];
  const cartItems = LISTINGS.filter((item) => addedIds.includes(item.id));

  const renderHomeScreen = () => (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { display: none; }
        input:focus { outline: none; border-color: #c94b6b !important; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp .3s ease forwards; }
        .card-wrap { transition: transform .15s; cursor: pointer; }
        .card-wrap:hover { transform: translateY(-2px); }
        .heart-btn {
          position: absolute; top: 8px; right: 8px;
          width: 30px; height: 30px; border-radius: 50%;
          background: rgba(255,255,255,0.92);
          border: none; cursor: pointer; font-size: 14px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.10);
          transition: transform .15s;
        }
        .heart-btn:hover { transform: scale(1.2); }
        .tab-pill {
          padding: 6px 18px; border-radius: 20px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px; font-weight: 600;
          border: none; cursor: pointer;
          transition: all .15s; white-space: nowrap;
        }
        .cat-wrap {
          display: flex; flex-direction: column;
          align-items: center; gap: 5px; cursor: pointer; flex: 1;
        }
        .cat-icon {
          width: 50px; height: 50px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 20px; transition: all .18s;
        }
        .add-btn {
          background: #c94b6b; color: #fff; border: none;
          border-radius: 20px; padding: 5px 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 11px; font-weight: 700; cursor: pointer;
          transition: background .15s;
        }
        .add-btn:hover { background: #b03d5a; }
        .add-btn:disabled { background: #ddd; color: #aaa; cursor: default; }
      `}</style>

      <div
        style={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          fontFamily: "'DM Sans', sans-serif",
          overflow: "hidden",
          color: "#1a1a1a",
        }}
      >
        <div
          style={{
            padding: "18px 20px 12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                color: "#d946a6",
                fontWeight: 700,
                letterSpacing: 1,
                textTransform: "uppercase",
              }}
            >
              Preluvd
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontStyle: "normal",
                fontWeight: 700,
                fontSize: 20,
                color: "#1a1a1a",
                lineHeight: 1.1,
                marginTop: 2,
              }}
            >
              Preloved Fashion
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={() => setNavScreen("cart")}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                cursor: "pointer",
                position: "relative",
                border: "1px solid #e8e8e8",
              }}
            >
              ♡
              {wishlist.length > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: -8,
                    right: -8,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "#d946a6",
                    border: "2px solid #fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 9,
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  {wishlist.length}
                </div>
              )}
            </button>
            <button
              onClick={() => setNavScreen("profile")}
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: "#f5f5f5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                cursor: "pointer",
                border: "1px solid #e8e8e8",
              }}
            >
              👤
            </button>
          </div>
        </div>

        <div style={{ padding: "0 20px 14px", flexShrink: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#f5f5f5",
              borderRadius: 12,
              padding: "10px 16px",
              border: "1px solid #e8e8e8",
              boxShadow: "none",
            }}
          >
            <span style={{ fontSize: 15, color: "#c94b6b" }}>🔍</span>
            <input
              value={searchVal}
              onChange={(event) => setSearchVal(event.target.value)}
              placeholder="Search the stash…"
              style={{
                flex: 1,
                background: "none",
                border: "none",
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 14,
                color: "#1a1a1a",
              }}
            />
            {searchVal && (
              <span
                onClick={() => setSearchVal("")}
                style={{
                  fontSize: 13,
                  color: "#a07070",
                  cursor: "pointer",
                }}
              >
                ✕
              </span>
            )}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", paddingBottom: 90 }}>
          <div style={{ padding: "0 20px 18px", flexShrink: 0 }}>
            <div
              style={{
                background: banner.bg,
                borderRadius: 22,
                padding: "22px 22px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                position: "relative",
                overflow: "hidden",
                minHeight: 130,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  right: -30,
                  top: -30,
                  width: 130,
                  height: 130,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.12)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 30,
                  bottom: -40,
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.08)",
                }}
              />

              <div style={{ zIndex: 1 }}>
                <div
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,0.82)",
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    textTransform: "uppercase",
                    marginBottom: 5,
                  }}
                >
                  {banner.eyebrow}
                </div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 900,
                    fontStyle: "italic",
                    fontSize: 26,
                    color: "#fff",
                    lineHeight: 1.1,
                    marginBottom: 5,
                    whiteSpace: "pre-line",
                  }}
                >
                  {banner.title}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "rgba(255,255,255,0.72)",
                    marginBottom: 14,
                  }}
                >
                  {banner.sub}
                </div>
                <button
                  onClick={() => setBannerIdx((prev) => (prev + 1) % BANNERS.length)}
                  style={{
                    background: "#fff",
                    color: "#c94b6b",
                    border: "none",
                    borderRadius: 20,
                    padding: "7px 18px",
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 800,
                    fontSize: 12,
                    letterSpacing: 0.5,
                    cursor: "pointer",
                  }}
                >
                  {banner.cta} →
                </button>
              </div>

              <div
                style={{
                  fontSize: 64,
                  zIndex: 1,
                  filter: "drop-shadow(0 4px 16px rgba(0,0,0,0.18))",
                }}
              >
                {banner.emoji}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 10 }}>
              {BANNERS.map((_, index) => (
                <div
                  key={index}
                  onClick={() => setBannerIdx(index)}
                  style={{
                    width: bannerIdx === index ? 20 : 6,
                    height: 6,
                    borderRadius: 6,
                    background: bannerIdx === index ? "#c94b6b" : "#f0d8d8",
                    cursor: "pointer",
                    transition: "all .2s",
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              padding: "0 20px 14px",
              overflowX: "auto",
              flexShrink: 0,
            }}
          >
            {TABS.map((tab) => (
              <button
                key={tab}
                className="tab-pill"
                onClick={() => setActiveTab(tab)}
                style={{
                  background: activeTab === tab ? "linear-gradient(135deg, #d85d87 0%, #c84373 100%)" : "#fff1f6",
                  color: activeTab === tab ? "#fff" : "#8d6672",
                  border: activeTab === tab ? "none" : "1.5px solid rgba(228, 180, 196, 0.9)",
                  boxShadow: activeTab === tab ? "0 8px 18px rgba(216,93,135,0.2)" : "none",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ padding: "0 20px 18px" }}>
            <div style={{ display: "flex", gap: 4 }}>
              {CATS.map((category) => (
                <div
                  key={category.id}
                  className="cat-wrap"
                  onClick={() => setActiveCat(category.id)}
                >
                  <div
                    className="cat-icon"
                    style={{
                      background: activeCat === category.id ? "#c94b6b" : "#fce8e8",
                      boxShadow:
                        activeCat === category.id
                          ? "0 4px 14px rgba(201,75,107,0.35)"
                          : "none",
                    }}
                  >
                    {category.icon}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      letterSpacing: 0.3,
                      color: activeCat === category.id ? "#c94b6b" : "#a07070",
                      textTransform: "uppercase",
                    }}
                  >
                    {category.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: "0 20px 12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 18,
                color: "#1a1a1a",
              }}
            >
              {activeTab} picks
              <span
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontStyle: "normal",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "#c94b6b",
                  marginLeft: 8,
                }}
              >
                ({visible.length})
              </span>
            </div>
            <button
              onClick={() => setActiveTab("Popular")}
              style={{
                fontSize: 12,
                color: "#c94b6b",
                fontWeight: 600,
                cursor: "pointer",
                background: "transparent",
                border: "none",
              }}
            >
              See all →
            </button>
          </div>

          <div
            style={{
              padding: "0 20px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            {visible.map((item) => (
              <div key={item.id} className="card-wrap fade-up">
                <div
                  style={{
                    background: "#fffdfd",
                    borderRadius: 18,
                    overflow: "hidden",
                    boxShadow: "0 12px 30px rgba(201,75,107,0.08)",
                    border: "1px solid rgba(228, 180, 196, 0.8)",
                  }}
                >
                  <div style={{ position: "relative" }}>
                    <img
                      src={item.img}
                      alt={item.title}
                      style={{
                        width: "100%",
                        height: 158,
                        objectFit: "cover",
                        display: "block",
                        background: "#fce8e8",
                        filter: item.sold ? "grayscale(40%) brightness(0.9)" : "none",
                      }}
                    />

                    {item.sold && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: "rgba(255,255,255,0.55)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <div
                          style={{
                            background: "#1a1a1a",
                            color: "#fff",
                            fontFamily: "'DM Sans', sans-serif",
                            fontWeight: 800,
                            fontSize: 11,
                            letterSpacing: 1.5,
                            textTransform: "uppercase",
                            padding: "5px 14px",
                            borderRadius: 20,
                          }}
                        >
                          Sold Out
                        </div>
                      </div>
                    )}

                    {!item.sold && (
                      <div
                        style={{
                          position: "absolute",
                          top: 8,
                          left: 8,
                          background: "rgba(255,255,255,0.94)",
                          borderRadius: 20,
                          padding: "3px 10px",
                          fontSize: 11,
                          fontWeight: 800,
                          color: "#c94b6b",
                          fontFamily: "'DM Sans', sans-serif",
                          boxShadow: "0 1px 6px rgba(0,0,0,0.08)",
                        }}
                      >
                        {item.price}
                      </div>
                    )}

                    <button
                      className="heart-btn"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleWish(item.id);
                      }}
                    >
                      {wishlist.includes(item.id) ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div style={{ padding: "10px 12px 12px" }}>
                    <div
                      style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 700,
                        fontSize: 14,
                        color: "#1a1a1a",
                        lineHeight: 1.2,
                        marginBottom: 3,
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ fontSize: 11, color: "#a07070", marginBottom: 8 }}>
                      {item.seller}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          background: "#fce8e8",
                          color: "#c94b6b",
                          fontSize: 10,
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: 20,
                          border: "1px solid #f0d0d0",
                          fontFamily: "'DM Sans', sans-serif",
                        }}
                      >
                        {item.condition}
                      </span>
                      <button
                        className="add-btn"
                        disabled={item.sold}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleAdded(item.id);
                        }}
                      >
                        {item.sold ? "Sold" : addedIds.includes(item.id) ? "Added" : "+ Add"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visible.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 20px", color: "#c4a0a0" }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>🫙</div>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontStyle: "italic",
                  fontSize: 18,
                  color: "#d0a0a8",
                }}
              >
                Nothing here yet
              </div>
              <div
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  marginTop: 5,
                  color: "#c4a0a0",
                }}
              >
                Check back soon — the girlies are restocking!
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const renderSearchScreen = () => (
    <div style={{ padding: 20, height: "100%", overflowY: "auto", background: "#ffffff" }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "#d946a6", fontWeight: 700, textTransform: "uppercase" }}>Search</div>
      <h2 style={{ marginTop: 12, fontSize: 24, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontStyle: "normal", color: "#1a1a1a" }}>Find your next piece</h2>
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 10, background: "#f5f5f5", borderRadius: 12, padding: "10px 16px", border: "1px solid #e8e8e8" }}>
        <span>🔍</span>
        <input
          value={searchVal}
          onChange={(event) => setSearchVal(event.target.value)}
          placeholder="Search clothes, bags, shoes..."
          style={{ flex: 1, border: "none", background: "transparent", fontSize: 14, color: "#1a1a1a" }}
        />
      </div>
      <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {CATS.filter((cat) => cat.id !== "all").map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCat(cat.id);
              setNavScreen("home");
            }}
            style={{ border: "1px solid #f0d8d8", background: "#fff", borderRadius: 999, padding: "8px 14px", color: "#a07070", fontWeight: 700 }}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {LISTINGS.filter((item) => item.title.toLowerCase().includes(searchVal.toLowerCase()) || searchVal === "").slice(0, 6).map((item) => (
          <div key={item.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #fce8e8", overflow: "hidden" }}>
            <img src={item.img} alt={item.title} style={{ width: "100%", height: 120, objectFit: "cover" }} />
            <div style={{ padding: 10 }}>
              <div style={{ fontWeight: 800, color: "#1a1a1a" }}>{item.title}</div>
              <div style={{ marginTop: 6, fontSize: 12, color: "#a07070" }}>{item.price}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSellScreen = () => (
    <div style={{ padding: 20, height: "100%", background: "#ffffff", overflowY: "auto" }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "#d946a6", fontWeight: 700, textTransform: "uppercase" }}>Sell</div>
      <h2 style={{ marginTop: 12, fontSize: 24, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "#1a1a1a" }}>List a new item</h2>
      <div style={{ marginTop: 20, display: "grid", gap: 12 }}>
        <input placeholder="Title" style={{ border: "1px solid #e8e8e8", borderRadius: 8, padding: "12px 14px", background: "#ffffff", color: "#1a1a1a" }} />
        <input placeholder="Price" style={{ border: "1px solid #e8e8e8", borderRadius: 8, padding: "12px 14px", background: "#ffffff", color: "#1a1a1a" }} />
        <select style={{ border: "1px solid #e8e8e8", borderRadius: 8, padding: "12px 14px", background: "#ffffff", color: "#1a1a1a" }} defaultValue="clothes">
          <option value="clothes">Clothes</option>
          <option value="bags">Bags</option>
          <option value="shoes">Shoes</option>
          <option value="trinkets">Trinkets</option>
        </select>
        <textarea placeholder="Description" rows={4} style={{ border: "1px solid #e8e8e8", borderRadius: 8, padding: "12px 14px", background: "#ffffff", color: "#1a1a1a", resize: "vertical" }} />
        <button onClick={() => setNavScreen("orders")} style={{ background: "#d946a6", color: "#fff", border: "none", borderRadius: 8, padding: "12px 16px", fontWeight: 600, cursor: "pointer" }}>Publish listing</button>
      </div>
    </div>
  );

  const renderOrdersScreen = () => (
    <div style={{ padding: 20, height: "100%", background: "#ffffff", overflowY: "auto" }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "#d946a6", fontWeight: 700, textTransform: "uppercase" }}>Orders</div>
      <h2 style={{ marginTop: 12, fontSize: 24, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "#1a1a1a" }}>Your recent activity</h2>
      <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
        {[
          { id: "#PR-1042", item: "Satin Slip Dress", status: "Shipped" },
          { id: "#PR-1038", item: "Gold Charm Bracelet", status: "In escrow" },
          { id: "#PR-1031", item: "Mini Bamboo Bag", status: "Delivered" },
        ].map((order) => (
          <div key={order.id} style={{ background: "#fff8f8", borderRadius: 16, border: "1px solid #fce8e8", padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 800 }}>{order.item}</div>
              <span style={{ background: "#fce8e8", color: "#c94b6b", borderRadius: 999, padding: "6px 10px", fontSize: 11, fontWeight: 700 }}>{order.status}</span>
            </div>
            <div style={{ marginTop: 8, color: "#a07070", fontSize: 12 }}>{order.id}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProfileScreen = () => (
    <div style={{ padding: 20, height: "100%", background: "#ffffff", overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg,#f5d0d0,#c94b6b)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👩‍🦱</div>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 2, color: "#c94b6b", fontWeight: 800, textTransform: "uppercase" }}>Profile</div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>@rosette_ng</div>
        </div>
      </div>
      <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        {[
          ["12", "Listings"],
          ["4", "Sales"],
          ["2", "Saved"],
        ].map(([value, label]) => (
          <div key={label} style={{ background: "#fff8f8", border: "1px solid #fce8e8", borderRadius: 16, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900 }}>{value}</div>
            <div style={{ fontSize: 11, color: "#a07070" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 26, display: "grid", gap: 12 }}>
        <button onClick={() => setNavScreen("cart")} style={{ background: "#fce8e8", color: "#1a1a1a", border: "1px solid #f0d8d8", borderRadius: 12, padding: "14px 16px", fontWeight: 700, textAlign: "left" }}>Cart · {cartItems.length} items</button>
        <button onClick={() => setNavScreen("sell")} style={{ background: "#c94b6b", color: "#fff", border: "none", borderRadius: 12, padding: "14px 16px", fontWeight: 700, textAlign: "left" }}>List a new item</button>
        <button style={{ background: "#fff", color: "#1a1a1a", border: "1px solid #f0d8d8", borderRadius: 12, padding: "14px 16px", fontWeight: 700, textAlign: "left" }}>Settings</button>
      </div>
    </div>
  );

  const renderCartScreen = () => (
    <div style={{ padding: 20, height: "100%", background: "#ffffff", overflowY: "auto" }}>
      <div style={{ fontSize: 11, letterSpacing: 2, color: "#d946a6", fontWeight: 700, textTransform: "uppercase" }}>Cart</div>
      <h2 style={{ marginTop: 12, fontSize: 24, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: "#1a1a1a" }}>Saved pieces</h2>
      <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
        {cartItems.length === 0 ? (
          <div style={{ background: "#fff8f8", border: "1px solid #fce8e8", borderRadius: 16, padding: 18, textAlign: "center", color: "#a07070" }}>Your cart is empty.</div>
        ) : (
          cartItems.map((item) => (
            <div key={item.id} style={{ display: "flex", gap: 12, background: "#fff8f8", borderRadius: 16, border: "1px solid #fce8e8", padding: 10 }}>
              <img src={item.img} alt={item.title} style={{ width: 84, height: 84, borderRadius: 12, objectFit: "cover" }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800 }}>{item.title}</div>
                <div style={{ marginTop: 6, color: "#a07070", fontSize: 12 }}>{item.condition}</div>
                <div style={{ marginTop: 8, fontWeight: 800, color: "#c94b6b" }}>{item.price}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <Shell navScreen={navScreen} setNavScreen={setNavScreen}>
      {navScreen === "home" && renderHomeScreen()}
      {navScreen === "search" && renderSearchScreen()}
      {navScreen === "sell" && renderSellScreen()}
      {navScreen === "orders" && renderOrdersScreen()}
      {navScreen === "profile" && renderProfileScreen()}
      {navScreen === "cart" && renderCartScreen()}
    </Shell>
  );
}

function Shell({
  children,
  navScreen,
  setNavScreen,
}: {
  children: React.ReactNode;
  navScreen: string;
  setNavScreen: (value: string) => void;
}) {
  const NAV = [
    { id: "home", icon: "🏠", label: "Home" },
    { id: "search", icon: "🔍", label: "Search" },
    { id: "sell", icon: "➕", label: "Sell" },
    { id: "orders", icon: "📦", label: "Orders" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  return (
    <div
      style={{
        background: "radial-gradient(circle at top, #fff7fb 0%, #f9ebf2 38%, #f4dfe8 100%)",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 390,
          height: "100vh",
          maxHeight: 844,
          background: "#ffffff",
          position: "relative",
          overflow: "hidden",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          border: "1px solid #e8e8e8",
        }}
      >
        {children}

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            background: "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,247,250,0.99) 100%)",
            borderTop: "1px solid rgba(228, 180, 196, 0.9)",
            display: "flex",
            justifyContent: "space-around",
            padding: "10px 0 20px",
            zIndex: 100,
            boxShadow: "0 -8px 24px rgba(201,75,107,0.05)",
          }}
        >
          {NAV.map((item) => (
            <div
              key={item.id}
              onClick={() => setNavScreen(item.id)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
                cursor: "pointer",
                padding: "4px 10px",
                borderRadius: 12,
                background: navScreen === item.id ? "#fff1f6" : "transparent",
                transition: "background .15s",
              }}
            >
              {item.id === "sell" ? (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #d85d87 0%, #c84373 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    marginTop: -14,
                    boxShadow: "0 10px 22px rgba(216,93,135,0.28)",
                  }}
                >
                  {item.icon}
                </div>
              ) : (
                <div style={{ fontSize: 20 }}>{item.icon}</div>
              )}
              <div
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: 0.3,
                  color: navScreen === item.id ? "#d45b85" : "#b3969b",
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
