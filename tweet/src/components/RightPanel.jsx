// import { Box } from "@mui/material";

// const RightPanel = () => {
//   return <Box className="right-panel"></Box>; // ✅ Empty Right Panel
// };

// export default RightPanel;

import "../styles/RightPanel.css";
import { TrendingUp } from "@mui/icons-material";

const trends = [
  { tag: "#BreakingNews", tweets: "150K" },
  { tag: "#WorldNews", tweets: "80K" },
  { tag: "#TechTrends", tweets: "65K" },
  { tag: "#SportsUpdate", tweets: "90K" },
  { tag: "#Entertainment", tweets: "70K" },
];

const RightPanel = () => {
  return (
    <div className="right-panel">
      <h3 className="trends-title">
        <TrendingUp style={{ fontSize: 22, marginRight: 6 }} /> Trends for you
      </h3>
      <div className="trends-list">
        {trends.map((trend, index) => (
          <div key={index} className="trend-item">
            <p className="trend-tag">{trend.tag}</p>
            <p className="trend-count">{trend.tweets} Tweets</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RightPanel;
