// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract ContractManager is Ownable, ReentrancyGuard {
    enum ContractStatus { Pending, Active, Completed, Cancelled }

    struct Milestone {
        string description;
        uint256 paymentAmount;
        uint256 deadline;
        bool isCompleted;
        bool isApproved;
    }

    struct PublicContract {
        uint256 id;
        string title;
        string description;
        uint256 totalBudget;
        uint256 paidAmount;
        address contractor;
        uint256 startDate;
        uint256 endDate;
        ContractStatus status;
        address createdBy;
        uint256 createdAt;
    }

    mapping(uint256 => PublicContract) public contracts;
    mapping(uint256 => Milestone[]) public contractMilestones;
    mapping(address => bool) public governmentAuthorities;
    uint256 public contractCounter;

    event ContractCreated(uint256 indexed contractId, string title, address contractor, uint256 totalBudget);
    event ContractActivated(uint256 indexed contractId);
    event MilestoneSubmitted(uint256 indexed contractId, uint256 milestoneIndex);
    event MilestoneApproved(uint256 indexed contractId, uint256 milestoneIndex, uint256 paymentAmount);
    event ContractCompleted(uint256 indexed contractId);
    event ContractCancelled(uint256 indexed contractId, string reason);
    event GovernmentAuthorityAdded(address indexed authority);
    event GovernmentAuthorityRemoved(address indexed authority);

    modifier onlyGovernmentAuthority() {
        require(governmentAuthorities[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    constructor() {
        governmentAuthorities[msg.sender] = true;
    }

    function createContract(
        string memory _title,
        string memory _description,
        uint256 _totalBudget,
        address _contractor,
        uint256 _startDate,
        uint256 _endDate,
        string[] memory _milestoneDescriptions,
        uint256[] memory _milestonePayments,
        uint256[] memory _milestoneDeadlines
    ) external onlyGovernmentAuthority returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(bytes(_description).length > 0, "Description required");
        require(_totalBudget > 0, "Budget must be positive");
        require(_contractor != address(0), "Invalid contractor address");
        require(_startDate < _endDate, "Invalid timeline");
        require(_milestoneDescriptions.length > 0, "At least one milestone required");
        require(
            _milestoneDescriptions.length == _milestonePayments.length &&
            _milestonePayments.length == _milestoneDeadlines.length,
            "Milestone arrays length mismatch"
        );

        uint256 totalMilestonePayments = 0;
        for (uint256 i = 0; i < _milestonePayments.length; i++) {
            totalMilestonePayments += _milestonePayments[i];
        }
        require(totalMilestonePayments == _totalBudget, "Milestone payments must equal total budget");

        contractCounter++;
        uint256 newContractId = contractCounter;

        contracts[newContractId] = PublicContract({
            id: newContractId,
            title: _title,
            description: _description,
            totalBudget: _totalBudget,
            paidAmount: 0,
            contractor: _contractor,
            startDate: _startDate,
            endDate: _endDate,
            status: ContractStatus.Pending,
            createdBy: msg.sender,
            createdAt: block.timestamp
        });

        for (uint256 i = 0; i < _milestoneDescriptions.length; i++) {
            contractMilestones[newContractId].push(Milestone({
                description: _milestoneDescriptions[i],
                paymentAmount: _milestonePayments[i],
                deadline: _milestoneDeadlines[i],
                isCompleted: false,
                isApproved: false
            }));
        }

        emit ContractCreated(newContractId, _title, _contractor, _totalBudget);
        return newContractId;
    }

    function activateContract(uint256 _contractId) external onlyGovernmentAuthority {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        PublicContract storage contractData = contracts[_contractId];
        require(contractData.status == ContractStatus.Pending, "Contract must be pending");
        
        contractData.status = ContractStatus.Active;
        emit ContractActivated(_contractId);
    }

    function cancelContract(uint256 _contractId, string memory _reason) external onlyGovernmentAuthority {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        PublicContract storage contractData = contracts[_contractId];
        require(
            contractData.status == ContractStatus.Pending || contractData.status == ContractStatus.Active,
            "Cannot cancel completed or cancelled contract"
        );
        
        contractData.status = ContractStatus.Cancelled;
        emit ContractCancelled(_contractId, _reason);
    }

    function addGovernmentAuthority(address _authority) external onlyOwner {
        require(_authority != address(0), "Invalid address");
        require(!governmentAuthorities[_authority], "Already an authority");
        
        governmentAuthorities[_authority] = true;
        emit GovernmentAuthorityAdded(_authority);
    }

    function removeGovernmentAuthority(address _authority) external onlyOwner {
        require(governmentAuthorities[_authority], "Not an authority");
        
        governmentAuthorities[_authority] = false;
        emit GovernmentAuthorityRemoved(_authority);
    }

    function submitMilestone(uint256 _contractId, uint256 _milestoneIndex) external {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        PublicContract storage contractData = contracts[_contractId];
        require(msg.sender == contractData.contractor, "Only contractor can submit");
        require(contractData.status == ContractStatus.Active, "Contract must be active");
        
        Milestone[] storage milestones = contractMilestones[_contractId];
        require(_milestoneIndex < milestones.length, "Invalid milestone index");
        
        Milestone storage milestone = milestones[_milestoneIndex];
        require(!milestone.isCompleted, "Milestone already completed");
        
        milestone.isCompleted = true;
        emit MilestoneSubmitted(_contractId, _milestoneIndex);
    }

    function approveMilestone(uint256 _contractId, uint256 _milestoneIndex) external payable onlyGovernmentAuthority nonReentrant {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        PublicContract storage contractData = contracts[_contractId];
        require(contractData.status == ContractStatus.Active, "Contract must be active");
        
        Milestone[] storage milestones = contractMilestones[_contractId];
        require(_milestoneIndex < milestones.length, "Invalid milestone index");
        
        Milestone storage milestone = milestones[_milestoneIndex];
        require(milestone.isCompleted, "Milestone not submitted");
        require(!milestone.isApproved, "Milestone already approved");
        require(block.timestamp <= milestone.deadline, "Milestone deadline passed");
        require(msg.value == milestone.paymentAmount, "Incorrect payment amount");
        
        milestone.isApproved = true;
        contractData.paidAmount += milestone.paymentAmount;
        
        (bool success, ) = contractData.contractor.call{value: milestone.paymentAmount}("");
        require(success, "Payment transfer failed");
        
        emit MilestoneApproved(_contractId, _milestoneIndex, milestone.paymentAmount);
        
        _checkContractCompletion(_contractId);
    }

    function _checkContractCompletion(uint256 _contractId) private {
        Milestone[] storage milestones = contractMilestones[_contractId];
        bool allApproved = true;
        
        for (uint256 i = 0; i < milestones.length; i++) {
            if (!milestones[i].isApproved) {
                allApproved = false;
                break;
            }
        }
        
        if (allApproved) {
            contracts[_contractId].status = ContractStatus.Completed;
            emit ContractCompleted(_contractId);
        }
    }

    function getContract(uint256 _contractId) external view returns (
        uint256 id,
        string memory title,
        string memory description,
        uint256 totalBudget,
        uint256 paidAmount,
        address contractor,
        uint256 startDate,
        uint256 endDate,
        ContractStatus status,
        address createdBy,
        uint256 createdAt
    ) {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        PublicContract storage contractData = contracts[_contractId];
        
        return (
            contractData.id,
            contractData.title,
            contractData.description,
            contractData.totalBudget,
            contractData.paidAmount,
            contractData.contractor,
            contractData.startDate,
            contractData.endDate,
            contractData.status,
            contractData.createdBy,
            contractData.createdAt
        );
    }

    function getMilestones(uint256 _contractId) external view returns (Milestone[] memory) {
        require(_contractId > 0 && _contractId <= contractCounter, "Invalid contract ID");
        return contractMilestones[_contractId];
    }

    function getContractsByStatus(ContractStatus _status) external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= contractCounter; i++) {
            if (contracts[i].status == _status) {
                count++;
            }
        }
        
        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= contractCounter; i++) {
            if (contracts[i].status == _status) {
                result[index] = i;
                index++;
            }
        }
        
        return result;
    }

    function getContractsByContractor(address _contractor) external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= contractCounter; i++) {
            if (contracts[i].contractor == _contractor) {
                count++;
            }
        }
        
        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= contractCounter; i++) {
            if (contracts[i].contractor == _contractor) {
                result[index] = i;
                index++;
            }
        }
        
        return result;
    }

    function getAllContracts() external view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](contractCounter);
        for (uint256 i = 1; i <= contractCounter; i++) {
            result[i - 1] = i;
        }
        return result;
    }
}
