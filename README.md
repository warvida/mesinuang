# 💎 Mesin Uang (MU) - Official TON Jetton Utility Token

Official repository for **Mesin Uang (MU)**, a TEP-74 standard utility token on the TON Blockchain for the Artificial Intelligence (AI) and Economic Intelligence (EI / Kecerdasan Ekonomi) ecosystem.

---

## 📌 Token Specifications

| Parameter | Value |
| :--- | :--- |
| **Token Name** | Mesin Uang |
| **Symbol / Ticker** | `MU` |
| **Total Supply** | `1,000,000,000` (1 Billion MU) |
| **Decimals** | `9` |
| **Network** | TON Mainnet |
| **Standard** | Jetton (TEP-74 / TEP-64 Off-chain Metadata) |
| **Admin Control** | Mintable (Admin Only) — Revokable |
| **Jetton Master (TEP-74)** | [`EQDV7oyzrGl5W6m4Icf_iSaL1z7EM0nhTiLE8t3nMuFLh7HF`](https://tonviewer.com/EQDV7oyzrGl5W6m4Icf_iSaL1z7EM0nhTiLE8t3nMuFLh7HF) |
| **Admin Wallet** | [`EQAleoed649QywoLVz3JUxaeyyGXm10MYOOQ2XKBMCEHTUHT`](https://tonviewer.com/EQAleoed649QywoLVz3JUxaeyyGXm10MYOOQ2XKBMCEHTUHT) |

---

## 📁 Repository Structure

```
.
├── logo/
│   ├── logo.png             # Official 512x512 Token Logo PNG
│   └── README.md            # Logo replacement guide
├── metadata/
│   └── metadata.json        # Off-chain TEP-64 compliant JSON metadata
├── contracts/
│   ├── jetton_master.tact   # TEP-74 Jetton Master Smart Contract (Tact)
│   └── jetton_wallet.tact   # TEP-74 Jetton Wallet Smart Contract (Tact)
├── scripts/
│   ├── deployJettonMaster.ts # Blueprint deployment script
│   └── testJettonSandbox.ts  # TON Sandbox TEP-74 verification tests
├── deploy.html               # Web-based TonConnect Deployer & Minter
└── README.md                # Technical and deployment documentation
```

---

## 🌐 1. Public Metadata & Logo URLs (GitHub Pages)

To activate GitHub Pages so wallets and DEXes can fetch your token logo and metadata:

1. Open your repository on GitHub: `https://github.com/warvida/mesinuang`
2. Go to **Settings** -> **Pages**.
3. Under **Build and deployment** -> **Branch**, select `main` and `/ (root)`.
4. Click **Save**.

### Active Public Endpoints:
- 🖼️ **Logo PNG (512x512):**  
  `https://warvida.github.io/mesinuang/logo/logo.png`
- 📜 **Metadata JSON (TEP-64):**  
  `https://warvida.github.io/mesinuang/metadata/metadata.json`

---

## 🚀 2. Deployment Status

> [!IMPORTANT]
> **Kontrak TEP-74 baru sudah ter-compile dan teruji di TON Sandbox.** Gunakan Web Deployer atau Blueprint CLI dengan wallet admin (`EQAleoed649QywoLVz3JUxaeyyGXm10MYOOQ2XKBMCEHTUHT`) untuk deploy & mint 1.000.000.000 MU ke mainnet.

### Deploy & Mint via Blueprint CLI

1. Install dependencies:
   ```bash
   npm install
   ```
2. Build smart contracts:
   ```bash
   npx blueprint build --all
   ```
3. Uji kontrak di TON Sandbox:
   ```bash
   npx ts-node scripts/testJettonSandbox.ts
   ```
4. Deploy & mint kontrak ke mainnet:
   ```bash
   npx blueprint run deployJettonMaster --mainnet
   ```

### 🌐 Web Deployer (Alternatif)
Untuk deploy/mint via browser tanpa CLI, gunakan:
👉 **[https://warvida.github.io/mesinuang/deploy.html](https://warvida.github.io/mesinuang/deploy.html)**

---

## 🔐 3. Revoking Admin Ownership (Trustless Tokenomics)

To build trust in your community, revoke admin ownership after minting total supply:

1. **Via Minter UI:** Navigate to your Jetton admin page on `minter.ton.org` and click **"Revoke Ownership"**.
2. **Via Contract Message:** Send `RevokeAdmin` message (opcode `0x4DC53751`) from the admin wallet.
3. Once revoked, no further tokens can ever be minted, guaranteeing a fixed supply of **1,000,000,000 MU**.

---

## 🌊 4. Listing & Liquidity Pools (DEX)

### 📈 STON.fi (v1 / v2)
1. Go to [STON.fi Pools](https://app.ston.fi/pools).
2. Connect owner wallet containing **MU** tokens and **TON**.
3. Click **"Add Liquidity"** / **"Create Pool"**.
4. Select `TON` and paste your **MU Jetton Master Address**.
5. Deposit your initial MU liquidity and TON (e.g. 500,000,000 MU + 100 TON) to establish the initial price.

### 🔄 DeDust.io
1. Go to [DeDust Pools](https://dedust.io/pools).
2. Connect your TON Wallet.
3. Click **"Create Pool"**, choose **Volatile Pool** (`TON` / `MU`).
4. Deposit initial MU liquidity and TON.

---

## 📝 5. Deployed Contract Addresses

| Description | Mainnet Address | Status |
| :--- | :--- | :--- |
| **Jetton Master (TEP-74)** | [`EQDV7oyzrGl5W6m4Icf_iSaL1z7EM0nhTiLE8t3nMuFLh7HF`](https://tonviewer.com/EQDV7oyzrGl5W6m4Icf_iSaL1z7EM0nhTiLE8t3nMuFLh7HF) | ⏳ Siap Deploy & Mint |
| **Admin Wallet** | [`EQAleoed649QywoLVz3JUxaeyyGXm10MYOOQ2XKBMCEHTUHT`](https://tonviewer.com/EQAleoed649QywoLVz3JUxaeyyGXm10MYOOQ2XKBMCEHTUHT) | ✅ Active Admin |
| **STON.fi LP Pool** | `[PLACEHOLDER_STONFI_POOL]` | Pending LP Creation |
| **DeDust LP Pool** | `[PLACEHOLDER_DEDUST_POOL]` | Pending LP Creation |

---

## ⚠️ Security & Best Practices Warning

> [!WARNING]
> - **Immutability of Metadata:** Ensure `metadata.json` and `logo.png` URLs are active on GitHub Pages **before** deploying the contract.
> - **Liquidity Lock:** Lock or burn your LP tokens on STON.fi / DeDust after adding liquidity to prevent rug-pull accusations.
> - **Admin Revocation:** Revoke ownership to guarantee 100% fixed supply.

---

## 📄 License
This project is open-source and licensed under the [MIT License](LICENSE).
