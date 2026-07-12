// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./SeleniumCoin.sol";
import "./ElectrumCoin.sol";

contract PaymentProcessor is Ownable, Pausable {
    SeleniumCoin public seleniumCoin;
    ElectrumCoin public electrumCoin;

    struct Product {
        string name;
        uint256 seleniumPrice;
        uint256 electrumPrice;
        uint256 stock;
        bool active;
    }

    uint256 public nextProductId;
    uint256 public combinedBonusRate = 5;

    mapping(uint256 => Product) public products;

    event PaymentMade(address indexed payer, uint256 selAmount, uint256 elcAmount, uint256 bonus);
    event ProductCreated(uint256 indexed productId, string name, uint256 seleniumPrice, uint256 electrumPrice, uint256 stock);
    event ProductPurchased(address indexed buyer, uint256 indexed productId, uint256 selAmount, uint256 elcAmount, uint256 bonus);

    constructor(address _seleniumCoin, address _electrumCoin, address initialOwner)
        Ownable(initialOwner)
    {
        seleniumCoin = SeleniumCoin(_seleniumCoin);
        electrumCoin = ElectrumCoin(_electrumCoin);
    }

    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }

    function createProduct(
        string memory name,
        uint256 seleniumPrice,
        uint256 electrumPrice,
        uint256 stock
    ) external onlyOwner whenNotPaused returns (uint256 productId) {
        require(stock > 0, "Stock must be greater than zero");

        productId = ++nextProductId;
        products[productId] = Product({
            name: name,
            seleniumPrice: seleniumPrice,
            electrumPrice: electrumPrice,
            stock: stock,
            active: true
        });

        emit ProductCreated(productId, name, seleniumPrice, electrumPrice, stock);
        return productId;
    }

    function updateProduct(
        uint256 productId,
        string memory name,
        uint256 seleniumPrice,
        uint256 electrumPrice,
        uint256 stock,
        bool active
    ) external onlyOwner whenNotPaused {
        Product storage product = products[productId];
        require(bytes(product.name).length > 0 || productId <= nextProductId, "Product does not exist");

        product.name = name;
        product.seleniumPrice = seleniumPrice;
        product.electrumPrice = electrumPrice;
        product.stock = stock;
        product.active = active;
    }

    function makePayment(uint256 selAmount, uint256 elcAmount) external whenNotPaused {
        require(selAmount > 0 || elcAmount > 0, "Pay with at least one coin");

        uint256 bonus = 0;
        if (selAmount > 0 && elcAmount > 0) {
            bonus = (selAmount + elcAmount) * combinedBonusRate / 100;
        }

        emit PaymentMade(msg.sender, selAmount, elcAmount, bonus);

        if (selAmount > 0) {
            require(seleniumCoin.transferFrom(msg.sender, address(this), selAmount), "SELC transfer failed");
        }
        if (elcAmount > 0) {
            require(electrumCoin.transferFrom(msg.sender, address(this), elcAmount), "ELC transfer failed");
        }
    }

    function buyProduct(uint256 productId, uint256 selAmount, uint256 elcAmount) external whenNotPaused {
        Product storage product = products[productId];
        require(product.active, "Product inactive");
        require(product.stock > 0, "Out of stock");
        require(selAmount > 0 || elcAmount > 0, "Pay with at least one coin");

        bool usingBoth = selAmount > 0 && elcAmount > 0;
        bool usingSeleniumOnly = selAmount > 0 && elcAmount == 0;
        bool usingElectrumOnly = elcAmount > 0 && selAmount == 0;

        if (usingBoth) {
            require(selAmount >= product.seleniumPrice, "Insufficient SELC");
            require(elcAmount >= product.electrumPrice, "Insufficient ELC");
        } else if (usingSeleniumOnly) {
            require(selAmount >= product.seleniumPrice, "Insufficient SELC");
        } else if (usingElectrumOnly) {
            require(elcAmount >= product.electrumPrice, "Insufficient ELC");
        }

        uint256 bonus = 0;
        if (usingBoth) {
            bonus = (selAmount + elcAmount) * combinedBonusRate / 100;
        }

        if (selAmount > 0) {
            require(seleniumCoin.transferFrom(msg.sender, address(this), selAmount), "SELC transfer failed");
        }
        if (elcAmount > 0) {
            require(electrumCoin.transferFrom(msg.sender, address(this), elcAmount), "ELC transfer failed");
        }

        product.stock -= 1;
        emit ProductPurchased(msg.sender, productId, selAmount, elcAmount, bonus);
    }

    function setBonusRate(uint256 newRate) external onlyOwner {
        require(newRate <= 20, "Bonus rate too high");
        combinedBonusRate = newRate;
    }

    function withdrawTokens(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(msg.sender, amount);
    }
}