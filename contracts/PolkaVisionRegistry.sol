// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PolkaVisionRegistry {
    struct AnalysisResult {
        uint256 riskScore;
        uint256 diversityScore;
        uint256 timestamp;
        string portfolioHash;
        string recommendation;
    }

    struct UserPreferences {
        uint8 riskTolerance;
        bool alertsEnabled;
        uint256 rebalanceThreshold;
        uint256 updatedAt;
    }

    mapping(address => AnalysisResult[]) public analyses;
    mapping(address => UserPreferences) public preferences;
    mapping(address => uint256) public analysisCount;

    event AnalysisStored(address indexed user, uint256 riskScore, uint256 diversityScore, uint256 timestamp);
    event PreferencesUpdated(address indexed user, uint8 riskTolerance, bool alertsEnabled);

    function storeAnalysis(uint256 riskScore, uint256 diversityScore, string calldata portfolioHash, string calldata recommendation) external {
        require(riskScore <= 100, "Risk score must be 0-100");
        require(diversityScore <= 100, "Diversity score must be 0-100");
        analyses[msg.sender].push(AnalysisResult({ riskScore: riskScore, diversityScore: diversityScore, timestamp: block.timestamp, portfolioHash: portfolioHash, recommendation: recommendation }));
        analysisCount[msg.sender]++;
        emit AnalysisStored(msg.sender, riskScore, diversityScore, block.timestamp);
    }

    function updatePreferences(uint8 riskTolerance, bool alertsEnabled, uint256 rebalanceThreshold) external {
        require(riskTolerance >= 1 && riskTolerance <= 3, "Invalid risk tolerance");
        require(rebalanceThreshold <= 100, "Threshold must be 0-100");
        preferences[msg.sender] = UserPreferences({ riskTolerance: riskTolerance, alertsEnabled: alertsEnabled, rebalanceThreshold: rebalanceThreshold, updatedAt: block.timestamp });
        emit PreferencesUpdated(msg.sender, riskTolerance, alertsEnabled);
    }

    function getLatestAnalysis(address user) external view returns (uint256, uint256, uint256, string memory, string memory) {
        require(analysisCount[user] > 0, "No analyses found");
        AnalysisResult memory r = analyses[user][analysisCount[user] - 1];
        return (r.riskScore, r.diversityScore, r.timestamp, r.portfolioHash, r.recommendation);
    }

    function getAnalysisHistory(address user, uint256 offset, uint256 limit) external view returns (AnalysisResult[] memory) {
        uint256 total = analysisCount[user];
        if (offset >= total) return new AnalysisResult[](0);
        uint256 end = offset + limit > total ? total : offset + limit;
        AnalysisResult[] memory results = new AnalysisResult[](end - offset);
        for (uint256 i = 0; i < end - offset; i++) results[i] = analyses[user][offset + i];
        return results;
    }

    function getPreferences(address user) external view returns (UserPreferences memory) {
        return preferences[user];
    }
}
