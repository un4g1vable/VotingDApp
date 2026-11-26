import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();
async function setup() {
  const [alice, bob] = await ethers.getSigners();
  const ballot = await ethers.deployContract("ClassVote");
  const secondBallot = await ethers.getContractAt("ClassVote", await ballot.getAddress(), bob);
  return { alice, bob, ballot, secondBallot };
}

describe("ClassVote", function () {
  it("counts both options independently for different addresses", async function () {
    const { ballot, bob, secondBallot } = await networkHelpers.loadFixture(setup);
    expect(await ballot.results()).to.deep.equal([0n, 0n]);
    await ballot.vote(true);
    expect(await ballot.results()).to.deep.equal([1n, 0n]);
    expect(await ballot.hasVoted(bob.address)).to.equal(false);
    await secondBallot.vote(false);
    expect(await ballot.results()).to.deep.equal([1n, 1n]);
  });

  it("emits Voted with the sender and their choice", async function () {
    const { ballot, alice } = await networkHelpers.loadFixture(setup);
    await expect(ballot.vote(false)).to.emit(ballot, "Voted").withArgs(alice.address, false);
  });

  it("rejects a second vote and preserves the tally", async function () {
    const { ballot, alice } = await networkHelpers.loadFixture(setup);
    await ballot.vote(false);
    await expect(ballot.vote(true)).to.be.revertedWith("Already voted");
    expect(await ballot.results()).to.deep.equal([0n, 1n]);
    expect(await ballot.hasVoted(alice.address)).to.equal(true);
  });
});
