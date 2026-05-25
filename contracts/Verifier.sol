// SPDX-License-Identifier: GPL-3.0
/*
    Copyright 2021 0KIMS association.

    This file is generated with [snarkJS](https://github.com/iden3/snarkjs).

    snarkJS is a free software: you can redistribute it and/or modify it
    under the terms of the GNU General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    snarkJS is distributed in the hope that it will be useful, but WITHOUT
    ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
    or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public
    License for more details.

    You should have received a copy of the GNU General Public License
    along with snarkJS. If not, see <https://www.gnu.org/licenses/>.
*/

pragma solidity >=0.7.0 <0.9.0;

import "./interfaces/IVerifier.sol";
contract Groth16Verifier is IVerifier {
    // Scalar field size
    uint256 constant r    = 21888242871839275222246405745257275088548364400416034343698204186575808495617;
    // Base field size
    uint256 constant q   = 21888242871839275222246405745257275088696311157297823662689037894645226208583;

    // Verification Key data
    uint256 constant alphax  = 6737345842018420369500059221610577058199865431524993242717818437374504979854;
    uint256 constant alphay  = 5004521085812774524599472047935475418038414981509679893853663906504575860813;
    uint256 constant betax1  = 12899679345761732270305535217175050291845087472806329941922016646726493783619;
    uint256 constant betax2  = 12439222093407717562033347049078896363315720124075530392719086113837917040604;
    uint256 constant betay1  = 16103537640851708944040271741468425643745110098002641533623659382547961625036;
    uint256 constant betay2  = 13057965377779208677460880382037199363804697239443783904183783204282356897075;
    uint256 constant gammax1 = 11559732032986387107991004021392285783925812861821192530917403151452391805634;
    uint256 constant gammax2 = 10857046999023057135944570762232829481370756359578518086990519993285655852781;
    uint256 constant gammay1 = 4082367875863433681332203403145435568316851327593401208105741076214120093531;
    uint256 constant gammay2 = 8495653923123431417604973247489272438418190587263600148770280649306958101930;
    uint256 constant deltax1 = 6827408606295311824071395950178154605148280624262834317176519878339019270042;
    uint256 constant deltax2 = 1503540067462908752882048464190399106695931594967073480842177295246319208255;
    uint256 constant deltay1 = 6367665476907254760810487442908339789222088715270598574845408469039633168334;
    uint256 constant deltay2 = 6840489067995214142051740620945401186468773807098192291356474462515323023663;

    
    uint256 constant IC0x = 8603149866604401574877947326338590133743749088865670463455873817006230825597;
    uint256 constant IC0y = 13799308470621806438732696997774465400925961722536922761521475431304566632773;
    
    uint256 constant IC1x = 9376087513249604972148820851872749859215342121980397906784812988738814339232;
    uint256 constant IC1y = 9590055890260952049677186469764088906649004819742275138097715273130617186220;
    
    uint256 constant IC2x = 14220937657938431913549854435143099466054510691884738572589530763723554896059;
    uint256 constant IC2y = 13102798661503924961262295393793425102630650755926183777801440551192184559710;
    
    uint256 constant IC3x = 7042579471139610093278650984405118677438229975280380827784312488080993139256;
    uint256 constant IC3y = 1188115385891755163490657917538429448503730109748972056506840948282813686012;
    
    uint256 constant IC4x = 1699972989251037486782223142017345846493227509784543964357683452165551992902;
    uint256 constant IC4y = 1036636274477954317043379442881973290208256798151724771164764872937241135139;
    
    uint256 constant IC5x = 9683976145316421512013699055255954495786152695644522129571965756499798887566;
    uint256 constant IC5y = 4374520405989757572443657567277315128650041146445876731033850708463060759356;
    
    uint256 constant IC6x = 6794154333861866402454729026367852029007921631820798033409360514089418478733;
    uint256 constant IC6y = 12338508388772379055927108409853826147147794178690902246546219408377049355914;
    
    uint256 constant IC7x = 1717935539437290825071038750194812175113552768781836767632147798738195899465;
    uint256 constant IC7y = 9864076657577676143142813985494939720027554619833296561123856199552730577510;
    
    uint256 constant IC8x = 3450860392891642207144653311489115290434177810876240597519939252762273972299;
    uint256 constant IC8y = 3130183650017541207847477196041463371117156042743008505191409374749820949523;
    
    uint256 constant IC9x = 10652098152261854584163443501995566309660703842728922062979095679065895406091;
    uint256 constant IC9y = 14894318681949550681468183183402296853347192977624004863010240177893226471220;
    
    uint256 constant IC10x = 8866267995922186002016753463305905480272544000233642004736065446485530930503;
    uint256 constant IC10y = 5868454313601283077839581004846213617406163492888394792172827500424071538992;
    
    uint256 constant IC11x = 15766696809895535028835763791355282874233786744227745960424590326706756987286;
    uint256 constant IC11y = 18396813981630806202953462939228560135505952335561791176135114413475175364956;
    
    uint256 constant IC12x = 12202076884131173124310609235146733298908504387606004377321151228965520033422;
    uint256 constant IC12y = 20685211996672337268993040560040072485327693278186838805700642369863016120544;
    
    uint256 constant IC13x = 17106447296406703325859893755430253079853778957116297325888129548057169509829;
    uint256 constant IC13y = 14182439572314889750760530399564464919689716723225003002612301380613043720864;
    
    uint256 constant IC14x = 11235506783239599620297917645829007103026931327296781280863898850454202062217;
    uint256 constant IC14y = 15601704264462367225354329571327835377408790261882014666641664155829332498305;
    
 
    // Memory data
    uint16 constant pVk = 0;
    uint16 constant pPairing = 128;

    uint16 constant pLastMem = 896;

    function verifyProof(uint[2] calldata _pA, uint[2][2] calldata _pB, uint[2] calldata _pC, uint[14] calldata _pubSignals) public view override returns (bool) {
        assembly {
            function checkField(v) {
                if iszero(lt(v, r)) {
                    mstore(0, 0)
                    return(0, 0x20)
                }
            }
            
            // G1 function to multiply a G1 value(x,y) to value in an address
            function g1_mulAccC(pR, x, y, s) {
                let success
                let mIn := mload(0x40)
                mstore(mIn, x)
                mstore(add(mIn, 32), y)
                mstore(add(mIn, 64), s)

                success := staticcall(sub(gas(), 2000), 7, mIn, 96, mIn, 64)

                if iszero(success) {
                    mstore(0, 0)
                    return(0, 0x20)
                }

                mstore(add(mIn, 64), mload(pR))
                mstore(add(mIn, 96), mload(add(pR, 32)))

                success := staticcall(sub(gas(), 2000), 6, mIn, 128, pR, 64)

                if iszero(success) {
                    mstore(0, 0)
                    return(0, 0x20)
                }
            }

            function checkPairing(pA, pB, pC, pubSignals, pMem) -> isOk {
                let _pPairing := add(pMem, pPairing)
                let _pVk := add(pMem, pVk)

                mstore(_pVk, IC0x)
                mstore(add(_pVk, 32), IC0y)

                // Compute the linear combination vk_x
                
                g1_mulAccC(_pVk, IC1x, IC1y, calldataload(add(pubSignals, 0)))
                
                g1_mulAccC(_pVk, IC2x, IC2y, calldataload(add(pubSignals, 32)))
                
                g1_mulAccC(_pVk, IC3x, IC3y, calldataload(add(pubSignals, 64)))
                
                g1_mulAccC(_pVk, IC4x, IC4y, calldataload(add(pubSignals, 96)))
                
                g1_mulAccC(_pVk, IC5x, IC5y, calldataload(add(pubSignals, 128)))
                
                g1_mulAccC(_pVk, IC6x, IC6y, calldataload(add(pubSignals, 160)))
                
                g1_mulAccC(_pVk, IC7x, IC7y, calldataload(add(pubSignals, 192)))
                
                g1_mulAccC(_pVk, IC8x, IC8y, calldataload(add(pubSignals, 224)))
                
                g1_mulAccC(_pVk, IC9x, IC9y, calldataload(add(pubSignals, 256)))
                
                g1_mulAccC(_pVk, IC10x, IC10y, calldataload(add(pubSignals, 288)))
                
                g1_mulAccC(_pVk, IC11x, IC11y, calldataload(add(pubSignals, 320)))
                
                g1_mulAccC(_pVk, IC12x, IC12y, calldataload(add(pubSignals, 352)))
                
                g1_mulAccC(_pVk, IC13x, IC13y, calldataload(add(pubSignals, 384)))
                
                g1_mulAccC(_pVk, IC14x, IC14y, calldataload(add(pubSignals, 416)))
                

                // -A
                mstore(_pPairing, calldataload(pA))
                mstore(add(_pPairing, 32), mod(sub(q, calldataload(add(pA, 32))), q))

                // B
                mstore(add(_pPairing, 64), calldataload(pB))
                mstore(add(_pPairing, 96), calldataload(add(pB, 32)))
                mstore(add(_pPairing, 128), calldataload(add(pB, 64)))
                mstore(add(_pPairing, 160), calldataload(add(pB, 96)))

                // alpha1
                mstore(add(_pPairing, 192), alphax)
                mstore(add(_pPairing, 224), alphay)

                // beta2
                mstore(add(_pPairing, 256), betax1)
                mstore(add(_pPairing, 288), betax2)
                mstore(add(_pPairing, 320), betay1)
                mstore(add(_pPairing, 352), betay2)

                // vk_x
                mstore(add(_pPairing, 384), mload(add(pMem, pVk)))
                mstore(add(_pPairing, 416), mload(add(pMem, add(pVk, 32))))


                // gamma2
                mstore(add(_pPairing, 448), gammax1)
                mstore(add(_pPairing, 480), gammax2)
                mstore(add(_pPairing, 512), gammay1)
                mstore(add(_pPairing, 544), gammay2)

                // C
                mstore(add(_pPairing, 576), calldataload(pC))
                mstore(add(_pPairing, 608), calldataload(add(pC, 32)))

                // delta2
                mstore(add(_pPairing, 640), deltax1)
                mstore(add(_pPairing, 672), deltax2)
                mstore(add(_pPairing, 704), deltay1)
                mstore(add(_pPairing, 736), deltay2)


                let success := staticcall(sub(gas(), 2000), 8, _pPairing, 768, _pPairing, 0x20)

                isOk := and(success, mload(_pPairing))
            }

            let pMem := mload(0x40)
            mstore(0x40, add(pMem, pLastMem))

            // Validate that all evaluations ∈ F
            
            checkField(calldataload(add(_pubSignals, 0)))
            
            checkField(calldataload(add(_pubSignals, 32)))
            
            checkField(calldataload(add(_pubSignals, 64)))
            
            checkField(calldataload(add(_pubSignals, 96)))
            
            checkField(calldataload(add(_pubSignals, 128)))
            
            checkField(calldataload(add(_pubSignals, 160)))
            
            checkField(calldataload(add(_pubSignals, 192)))
            
            checkField(calldataload(add(_pubSignals, 224)))
            
            checkField(calldataload(add(_pubSignals, 256)))
            
            checkField(calldataload(add(_pubSignals, 288)))
            
            checkField(calldataload(add(_pubSignals, 320)))
            
            checkField(calldataload(add(_pubSignals, 352)))
            
            checkField(calldataload(add(_pubSignals, 384)))
            
            checkField(calldataload(add(_pubSignals, 416)))
            

            // Validate all evaluations
            let isValid := checkPairing(_pA, _pB, _pC, _pubSignals, pMem)

            mstore(0, isValid)
             return(0, 0x20)
         }
     }
 }
