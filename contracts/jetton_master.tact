import "@stdlib/deploy";
import "./jetton_wallet.tact";

// ============================================================================
// TEP-74 Jetton Master Standard Contract (Tact Standard for TON)
// Token: Mesin Uang (MU)
// Supply: 1,000,000,000 MU (1 Billion) | Decimals: 9
// ============================================================================

struct JettonData {
    totalSupply: Int;
    mintable: Bool;
    adminAddress: Address;
    content: Cell;
    walletCode: Cell;
}

message Mint {
    amount: Int as coins;
    receiver: Address;
}

message ChangeContent {
    content: Cell;
}

message RevokeAdmin {
}

contract JettonMaster with Deployable {
    totalSupply: Int as coins;
    mintable: Bool;
    adminAddress: Address;
    content: Cell;
    walletCode: Cell;

    init(adminAddress: Address, content: Cell) {
        self.totalSupply = 0;
        self.mintable = true;
        self.adminAddress = adminAddress;
        self.content = content;
        self.walletCode = (initOf JettonWallet(adminAddress, myAddress())).code;
    }

    receive(msg: Mint) {
        let ctx: Context = context();
        require(ctx.sender == self.adminAddress, "Only admin can mint");
        require(self.mintable, "Token is no longer mintable");
        require(msg.amount > 0, "Mint amount must be positive");

        self.totalSupply = self.totalSupply + msg.amount;
        self.deployWallet(msg.receiver, msg.amount, ctx.sender);
    }

    receive(msg: ChangeContent) {
        let ctx: Context = context();
        require(ctx.sender == self.adminAddress, "Only admin can change content");
        self.content = msg.content;
    }

    receive(msg: RevokeAdmin) {
        let ctx: Context = context();
        require(ctx.sender == self.adminAddress, "Only admin can revoke");
        self.adminAddress = newAddress(0, 0);
        self.mintable = false;
    }

    receive(msg: TokenBurnNotification) {
        let ctx: Context = context();
        let expectedWallet: Address = contractAddress(initOf JettonWallet(msg.sender, myAddress()));
        require(ctx.sender == expectedWallet, "Invalid burn notification sender");

        self.totalSupply = self.totalSupply - msg.amount;

        if (msg.responseDestination != null) {
            send(SendParameters{
                to: msg.responseDestination!!,
                value: 0,
                mode: SendRemainingValue + SendIgnoreErrors,
                bounce: false,
                body: TokenExcesses{
                    queryId: msg.queryId
                }.toCell()
            });
        }
    }

    fun deployWallet(to: Address, amount: Int, responseAddress: Address) {
        let walletInit: StateInit = initOf JettonWallet(to, myAddress());
        let walletAddress: Address = contractAddress(walletInit);

        send(SendParameters{
            to: walletAddress,
            value: 0,
            mode: SendRemainingValue,
            bounce: true,
            body: TokenTransferInternal{
                queryId: 0,
                amount: amount,
                from: myAddress(),
                responseAddress: responseAddress,
                forwardTonAmount: 0,
                forwardPayload: emptySlice()
            }.toCell(),
            code: walletInit.code,
            data: walletInit.data
        });
    }

    get fun get_jetton_data(): JettonData {
        return JettonData{
            totalSupply: self.totalSupply,
            mintable: self.mintable,
            adminAddress: self.adminAddress,
            content: self.content,
            walletCode: self.walletCode
        };
    }

    get fun get_wallet_address(owner: Address): Address {
        let walletInit: StateInit = initOf JettonWallet(owner, myAddress());
        return contractAddress(walletInit);
    }
}
