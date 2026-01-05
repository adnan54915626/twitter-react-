// import "../styles/Explore.css";

// const Explore = () => {
//   return (
//     <div className="explore-container">
//       <h2 className="explore-title">Explore What's Happening</h2>


//       <div className="explore-card">
//         <h3>#Health</h3>
//         <p>Morning walks improve productivity and mental health</p>
//         <span>55K Tweets</span>
//       </div>



//       <div className="explore-card">
//         <h3>#BreakingNews</h3>
//         <p>Lunar eclipse visible tonight 🌕</p>
//         <span>120K Tweets</span>
//       </div>

//       <div className="explore-card">
//         <h3>#TechTrends</h3>
//         <p>AI beats humans again! OpenAI drops new GPT model 🤖</p>
//         <span>89K Tweets</span>
//       </div>

//       <div className="explore-card">
//         <h3>#Entertainment</h3>
//         <p>Marvel drops new Avengers trailer 🎬</p>
//         <span>200K Tweets</span>
//       </div>

//       <div className="explore-card">
//         <h3>#Education</h3>
//         <p>New learning platforms booming post-AI evolution 📚</p>
//         <span>65K Tweets</span>
//       </div>

//       <div className="explore-card">
//         <h3>#SportsUpdate</h3>
//         <p>India qualifies for World Cup Final! 🏏</p>
//         <span>95K Tweets</span>
//       </div>




//     </div>
//   );
// };

// export default Explore;


import { useEffect, useRef, useState } from "react";
import "../styles/Explore.css";

const allTrends = [
  { tag: "#Health", tweets: "55K", desc: "Morning walks improve productivity and mental health" },
  { tag: "#BreakingNews", tweets: "120K", desc: "Lunar eclipse visible tonight 🌕" },
  { tag: "#TechTrends", tweets: "89K", desc: "OpenAI drops new GPT model 🤖" },
  { tag: "#Entertainment", tweets: "200K", desc: "New Avengers trailer drops 🎬" },
  { tag: "#Education", tweets: "65K", desc: "Post-AI learning platforms rising 📚" },
  { tag: "#Gaming", tweets: "180K", desc: "GTA 6 trailer breaks records 🎮" },
  { tag: "#AIRevolution", tweets: "130K", desc: "Robots start writing poetry 🤖✍️" },
  { tag: "#Politics", tweets: "70K", desc: "Election debates heating up 🔥" },
  { tag: "#Space", tweets: "95K", desc: "NASA discovers possible habitable planet 🪐" },
  { tag: "#Stocks", tweets: "40K", desc: "Tech stocks hit record highs 📈" },
];

const ITEMS_PER_PAGE = 3;

const Explore = () => {
  const [visibleTrends, setVisibleTrends] = useState([]);
  const [page, setPage] = useState(1);
  const loaderRef = useRef();

  // Load initial items
  useEffect(() => {
    loadMore();
  }, []);

  const loadMore = () => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    const nextItems = allTrends.slice(start, start + ITEMS_PER_PAGE);
    setVisibleTrends((prev) => [...prev, ...nextItems]);
    setPage((prev) => prev + 1);
  };

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        loadMore();
      }
    });

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [loaderRef, page]);

  return (
    <div className="explore-container">
      <h2 className="explore-title">Explore What's Happening</h2>
      {visibleTrends.map((trend, idx) => (
        <div key={idx} className="trend-card">
          <h3>{trend.tag}</h3>
          <p>{trend.desc}</p>
          <span>{trend.tweets} Tweets</span>
        </div>
      ))}
      <div ref={loaderRef} className="loading-trigger">
        <p></p>
      </div>
    </div>
  );
};

export default Explore;
