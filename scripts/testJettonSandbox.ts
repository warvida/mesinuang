import { Address, beginCell, toNano } from "@ton/core";
import { Blockchain } from "@ton/sandbox";
import { JettonMaster } from "../build/JettonMaster/tact_JettonMaster";
import { JettonWallet } from "../build/JettonMaster/tact_JettonWallet";
import assert from "node:assert";

async function main() {
    const blockchain = await Blockchain.create();
    const admin = await blockchain.treasury("admin");
    const recipient = await blockchain.treasury("recipient");

    const metadataUrl = "https://warvida.github.io/mesinuang/metadata/metadata.json";
    const contentCell = beginCell().storeUint(0x01, 8).storeStringTail(metadataUrl).endCell();

    const master = blockchain.openContract(await JettonMaster.fromInit(admin.address, contentCell));

    // 1. Deploy JettonMaster
    const deployRes = await master.send(
        admin.getSender(),
        { value: toNano("0.15") },
        { $$type: "Deploy", queryId: 0n }
    );
    assert(deployRes.transactions.every((tx) => tx.description.type === "generic" && tx.description.computePhase.type === "vm" && tx.description.computePhase.exitCode === 0), "Deploy failed");

    // 2. Mint 1,000,000,000 MU
    const totalMint = 1000000000000000000n;
    const mintRes = await master.send(
        admin.getSender(),
        { value: toNano("0.1") },
        { $$type: "Mint", amount: totalMint, receiver: admin.address }
    );
    for (const tx of mintRes.transactions) {
        if (tx.description.type === "generic" && tx.description.computePhase.type === "vm") {
            assert.strictEqual(tx.description.computePhase.exitCode, 0, `Mint tx failed with exitCode ${tx.description.computePhase.exitCode}`);
        }
    }

    const jettonData = await master.getGetJettonData();
    assert.strictEqual(jettonData.totalSupply, totalMint);
    assert.strictEqual(jettonData.mintable, true);

    const adminWalletAddr = await master.getGetWalletAddress(admin.address);
    const recipientWalletAddr = await master.getGetWalletAddress(recipient.address);
    const adminWallet = blockchain.openContract(JettonWallet.fromAddress(adminWalletAddr));
    const recipientWallet = blockchain.openContract(JettonWallet.fromAddress(recipientWalletAddr));

    assert.strictEqual((await adminWallet.getGetWalletData()).balance, totalMint);

    // 3. Transfer 100 MU using RAW TEP-74 0x0f8a7ea5 payload (as built by Tonkeeper / wallets)
    const sendAmount = toNano("100");
    const rawTep74TransferPayload = beginCell()
        .storeUint(0x0f8a7ea5, 32)         // TEP-74 transfer opcode
        .storeUint(123n, 64)               // query_id
        .storeCoins(sendAmount)            // amount
        .storeAddress(recipient.address)   // destination
        .storeAddress(admin.address)       // response_destination
        .storeBit(false)                   // custom_payload (none)
        .storeCoins(1n)                    // forward_ton_amount (1 nanoton notification, like Tonkeeper)
        .storeBit(false)                   // forward_payload (inline empty)
        .endCell();

    const transferRes = await admin.send({
        to: adminWalletAddr,
        value: toNano("0.05"),
        body: rawTep74TransferPayload,
    });

    for (const tx of transferRes.transactions) {
        if (tx.description.type === "generic") {
            const addr = Address.parseRaw(`0:${tx.address.toString(16).padStart(64, "0")}`);
            const isJettonContract = addr.equals(adminWalletAddr) || addr.equals(recipientWalletAddr) || addr.equals(master.address);
            if (tx.description.computePhase.type === "vm") {
                assert.strictEqual(
                    tx.description.computePhase.exitCode,
                    0,
                    `Transfer tx to ${addr} failed with exitCode ${tx.description.computePhase.exitCode}`
                );
            }
            if (isJettonContract) {
                assert.strictEqual(tx.description.aborted, false, `Jetton contract tx aborted at ${addr}`);
            }
        }
    }

    const adminDataAfter = await adminWallet.getGetWalletData();
    const recipientDataAfter = await recipientWallet.getGetWalletData();
    assert.strictEqual(adminDataAfter.balance, totalMint - sendAmount);
    assert.strictEqual(recipientDataAfter.balance, sendAmount);

    // 4. Test TokenBurn (0x595f07bc)
    const burnAmount = toNano("10");
    const rawBurnPayload = beginCell()
        .storeUint(0x595f07bc, 32)
        .storeUint(456n, 64)
        .storeCoins(burnAmount)
        .storeAddress(recipient.address)
        .storeBit(false)
        .endCell();

    const burnRes = await recipient.send({
        to: recipientWalletAddr,
        value: toNano("0.05"),
        body: rawBurnPayload,
    });
    for (const tx of burnRes.transactions) {
        if (tx.description.type === "generic" && tx.description.computePhase.type === "vm") {
            assert.strictEqual(tx.description.computePhase.exitCode, 0, `Burn failed: ${tx.description.computePhase.exitCode}`);
        }
    }
    assert.strictEqual((await recipientWallet.getGetWalletData()).balance, sendAmount - burnAmount);
    assert.strictEqual((await master.getGetJettonData()).totalSupply, totalMint - burnAmount);

    // 5. Test ChangeContent & RevokeAdmin
    const newContent = beginCell().storeUint(0x01, 8).storeStringTail("https://example.com/v2.json").endCell();
    const changeRes = await master.send(admin.getSender(), { value: toNano("0.05") }, { $$type: "ChangeContent", content: newContent });
    for (const tx of changeRes.transactions) {
        if (tx.description.type === "generic" && tx.description.computePhase.type === "vm") {
            assert.strictEqual(tx.description.computePhase.exitCode, 0);
        }
    }
    assert.strictEqual((await master.getGetJettonData()).content.hash().toString("hex"), newContent.hash().toString("hex"));

    const revokeRes = await master.send(admin.getSender(), { value: toNano("0.05") }, { $$type: "RevokeAdmin" });
    for (const tx of revokeRes.transactions) {
        if (tx.description.type === "generic" && tx.description.computePhase.type === "vm") {
            assert.strictEqual(tx.description.computePhase.exitCode, 0);
        }
    }
    assert.strictEqual((await master.getGetJettonData()).mintable, false);

    console.log("ALL SANDBOX TESTS PASSED: Deploy, Mint, TEP-74 Transfer (0x0f8a7ea5 @ 0.05 TON), Burn (0x595f07bc), ChangeContent, RevokeAdmin!");
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
