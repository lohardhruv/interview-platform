import { useAnimations, useFBX, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const animationFiles = {
	"Type To Sit": "/animations/Type To Sit.fbx",
	Typing: "/animations/Typing.fbx",
	Victory: "/animations/Victory.fbx",
	"Wave Hip Hop Dance": "/animations/Wave Hip Hop Dance.fbx",
	Waving: "/animations/Waving.fbx",
	"Asking Question": "/animations/Asking Question.fbx",
	"Having A Meeting": "/animations/Having A Meeting.fbx",
	"Hip Hop Dancing": "/animations/Hip Hop Dancing.fbx",
	Idle: "/animations/Idle.fbx",
	"Seated Idle": "/animations/Seated Idle.fbx",
	"Sit To Stand": "/animations/Sit To Stand.fbx",
	"Sit To Type": "/animations/Sit To Type.fbx",
	"Sitting Clap": "/animations/Sitting Clap.fbx",
	"Sitting Disapproval": "/animations/Sitting Disapproval.fbx",
	"Sitting Idle": "/animations/Sitting Idle.fbx",
	"Sitting Talking": "/animations/Sitting Talking.fbx",
	"Sitting Thumbs Up": "/animations/Sitting Thumbs Up.fbx",
	"Sitting Victory": "/animations/Sitting Victory.fbx",
	"Stand To Sit": "/animations/Stand To Sit.fbx",
	"Standing Greeting": "/animations/Standing Greeting.fbx",
};

const sittingTalkingAnimations = ["Sitting Talking", "Sitting Idle", "Having A Meeting"];

// Preload animations
Object.values(animationFiles).forEach((url) => {
	useFBX.preload(url);
});

// Web Speech API doesn't provide visemes, so we'll approximate based on phonemes
const createSimpleLipsync = (text) => {
	// Simple approximation: generate mouth movements based on vowels and consonants
	const words = text.split(' ');
	const visemes = [];
	let timeOffset = 0;

	words.forEach((word, index) => {
		const syllables = word.length / 3; // Rough estimate
		const wordDuration = 0.3 + (syllables * 0.15); // Duration per word

		// Add visemes for talking animation
		for (let i = 0; i < Math.ceil(syllables); i++) {
			visemes.push({
				visemeId: Math.floor(Math.random() * 8) + 2, // Random mouth shapes
				audioOffset: (timeOffset + (i * wordDuration / syllables)) * 1000
			});
		}

		timeOffset += wordDuration;

		// Add pause between words
		if (index < words.length - 1) {
			visemes.push({
				visemeId: 0, // Silence
				audioOffset: timeOffset * 1000
			});
			timeOffset += 0.1;
		}
	});

	return visemes;
};

// Simplified viseme mapping for Web Speech API
const azureToOculusVisemes = {
	0: "viseme_sil",
	1: "viseme_PP",
	2: "viseme_aa",
	3: "viseme_aa",
	4: "viseme_E",
	5: "viseme_RR",
	6: "viseme_I",
	7: "viseme_U",
	8: "viseme_O",
};

export function Avatar(props) {
	const { playAudio, headFollow, smoothMorphTarget, morphTargetSmoothing } = {
		playAudio: true,
		headFollow: true,
		smoothMorphTarget: true,
		morphTargetSmoothing: 0.5,
	};

	const [animation, setAnimation] = useState("Sitting Idle");
	const [audioEnabled, setAudioEnabled] = useState(false);
	const [isSpeaking, setIsSpeaking] = useState(false);
	const speechSynthRef = useRef(window.speechSynthesis);
	const currentUtteranceRef = useRef(null);
	const startTimeRef = useRef(0);

	// Generate lipsync data based on response text
	const lipsync = useMemo(() => {
		if (props.response?.response && props.response.response.length > 0) {
			return createSimpleLipsync(props.response.response);
		}
		return [];
	}, [props.response]);

	const { nodes, materials } = useGLTF("/models/6505ad3b7a4b5e00b4da04e8.glb");
	const { animations: idleAnimation } = useFBX("/animations/Sitting Idle.fbx");

	idleAnimation[0].name = "Sitting Idle";
	const group = useRef();

	// Enable audio after first user interaction
	useEffect(() => {
		const enableAudio = () => {
			setAudioEnabled(true);
			document.removeEventListener('click', enableAudio);
			document.removeEventListener('keydown', enableAudio);
		};

		document.addEventListener('click', enableAudio);
		document.addEventListener('keydown', enableAudio);

		return () => {
			document.removeEventListener('click', enableAudio);
			document.removeEventListener('keydown', enableAudio);
		};
	}, []);

	// Load all custom animations
	let animationFilesArray = Object.values(animationFiles);
	let customAnimations = [];
	for (let i = 0; i < animationFilesArray.length; i++) {
		let { animations } = useFBX(animationFilesArray[i]);
		animations[0].name = Object.keys(animationFiles)[i];
		customAnimations.push(animations[0]);
	}
	const { actions } = useAnimations([idleAnimation[0], ...customAnimations], group);

	// Handle text-to-speech with Web Speech API
	useEffect(() => {
		if (!playAudio || !audioEnabled || !props.response?.response) {
			setAnimation("Sitting Idle");
			setIsSpeaking(false);
			return;
		}

		// Cancel any ongoing speech
		speechSynthRef.current.cancel();

		// Create new utterance
		const utterance = new SpeechSynthesisUtterance(props.response.response);

		// Get available voices and set appropriate voice
		const voices = speechSynthRef.current.getVoices();
		const preferredVoice = voices.find(v => v.lang.startsWith('en-US')) || voices[0];
		if (preferredVoice) {
			utterance.voice = preferredVoice;
		}

		utterance.rate = 1.0;
		utterance.pitch = 1.0;
		utterance.volume = 1.0;

		utterance.onstart = () => {
			console.log("Speech started");
			setIsSpeaking(true);
			startTimeRef.current = Date.now();
			setAnimation(sittingTalkingAnimations[Math.floor(Math.random() * sittingTalkingAnimations.length)]);
		};

		utterance.onend = () => {
			console.log("Speech ended");
			setIsSpeaking(false);
			setAnimation("Sitting Idle");
		};

		utterance.onerror = (error) => {
			console.error("Speech synthesis error:", error);
			setIsSpeaking(false);
			setAnimation("Sitting Idle");
		};

		currentUtteranceRef.current = utterance;

		// Wait for voices to load
		if (voices.length === 0) {
			speechSynthRef.current.onvoiceschanged = () => {
				const newVoices = speechSynthRef.current.getVoices();
				const voice = newVoices.find(v => v.lang.startsWith('en-US')) || newVoices[0];
				if (voice) {
					utterance.voice = voice;
				}
				speechSynthRef.current.speak(utterance);
			};
		} else {
			speechSynthRef.current.speak(utterance);
		}

		return () => {
			speechSynthRef.current.cancel();
		};
	}, [props.response, playAudio, audioEnabled]);

	// Animate mouth based on lipsync data
	useFrame(() => {
		if (!isSpeaking) {
			// Reset mouth to neutral
			Object.values(azureToOculusVisemes).forEach((value) => {
				if (nodes.Wolf3D_Head.morphTargetDictionary[value] !== undefined) {
					if (!smoothMorphTarget) {
						nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]] = 0;
						nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]] = 0;
					} else {
						nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]] = THREE.MathUtils.lerp(
							nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]],
							0,
							morphTargetSmoothing
						);
						nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]] = THREE.MathUtils.lerp(
							nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]],
							0,
							morphTargetSmoothing
						);
					}
				}
			});
			return;
		}

		// Calculate current time in speech
		const currentTime = (Date.now() - startTimeRef.current) / 1000;

		// Reset all visemes first
		Object.values(azureToOculusVisemes).forEach((value) => {
			if (nodes.Wolf3D_Head.morphTargetDictionary[value] !== undefined) {
				if (!smoothMorphTarget) {
					nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]] = 0;
					nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]] = 0;
				} else {
					nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]] = THREE.MathUtils.lerp(
						nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[value]],
						0,
						morphTargetSmoothing
					);
					nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]] = THREE.MathUtils.lerp(
						nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[value]],
						0,
						morphTargetSmoothing
					);
				}
			}
		});

		// Apply current viseme
		for (let i = 0; i < lipsync.length; i++) {
			let visemeId = lipsync[i].visemeId;
			let visemeOffsetTime = lipsync[i].audioOffset / 1000;
			let nextVisemeOffsetTime = lipsync[i + 1] ? lipsync[i + 1].audioOffset / 1000 : currentTime + 1;

			if (currentTime >= visemeOffsetTime && currentTime < nextVisemeOffsetTime) {
				const visemeName = azureToOculusVisemes[visemeId];
				if (visemeName && nodes.Wolf3D_Head.morphTargetDictionary[visemeName] !== undefined) {
					if (!smoothMorphTarget) {
						nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[visemeName]] = 1;
						nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[visemeName]] = 1;
					} else {
						nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[visemeName]] = THREE.MathUtils.lerp(
							nodes.Wolf3D_Head.morphTargetInfluences[nodes.Wolf3D_Head.morphTargetDictionary[visemeName]],
							1,
							morphTargetSmoothing
						);
						nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[visemeName]] = THREE.MathUtils.lerp(
							nodes.Wolf3D_Teeth.morphTargetInfluences[nodes.Wolf3D_Teeth.morphTargetDictionary[visemeName]],
							1,
							morphTargetSmoothing
						);
					}
				}

				// Random blinking
				if (Math.random() < 0.01 && nodes.EyeLeft.morphTargetDictionary["eyeBlinkLeft"]) {
					nodes.EyeLeft.morphTargetInfluences[nodes.EyeLeft.morphTargetDictionary["eyeBlinkLeft"]] = 1;
					nodes.EyeRight.morphTargetInfluences[nodes.EyeRight.morphTargetDictionary["eyeBlinkRight"]] = 1;
				} else {
					if (nodes.EyeLeft.morphTargetDictionary["eyeBlinkLeft"]) {
						nodes.EyeLeft.morphTargetInfluences[nodes.EyeLeft.morphTargetDictionary["eyeBlinkLeft"]] = 0;
						nodes.EyeRight.morphTargetInfluences[nodes.EyeRight.morphTargetDictionary["eyeBlinkRight"]] = 0;
					}
				}
				break;
			}
		}
	});

	useEffect(() => {
		if (actions[animation]) {
			actions[animation].reset().fadeIn(0.5).play();

			return () => {
				if (actions[animation]) {
					actions[animation].fadeOut(0.5);
				}
			};
		} else {
			console.error(`Animation "${animation}" not found.`);
		}
	}, [animation, actions]);

	useFrame((state) => {
		if (headFollow) {
			group.current.getObjectByName("Head").lookAt(state.camera.position);
		}
	});

	return (
		<group {...props} dispose={null} ref={group}>
			<primitive object={nodes.Hips} />
			<skinnedMesh geometry={nodes.Wolf3D_Body.geometry} material={materials.Wolf3D_Body} skeleton={nodes.Wolf3D_Body.skeleton} />
			<skinnedMesh geometry={nodes.Wolf3D_Outfit_Bottom.geometry} material={materials.Wolf3D_Outfit_Bottom} skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton} />
			<skinnedMesh
				geometry={nodes.Wolf3D_Outfit_Footwear.geometry}
				material={materials.Wolf3D_Outfit_Footwear}
				skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton}
			/>
			<skinnedMesh geometry={nodes.Wolf3D_Outfit_Top.geometry} material={materials.Wolf3D_Outfit_Top} skeleton={nodes.Wolf3D_Outfit_Top.skeleton} />
			<skinnedMesh geometry={nodes.Wolf3D_Hair.geometry} material={materials.Wolf3D_Hair} skeleton={nodes.Wolf3D_Hair.skeleton} />
			<skinnedMesh
				name="EyeLeft"
				geometry={nodes.EyeLeft.geometry}
				material={materials.Wolf3D_Eye}
				skeleton={nodes.EyeLeft.skeleton}
				morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary}
				morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences}
			/>
			<skinnedMesh
				name="EyeRight"
				geometry={nodes.EyeRight.geometry}
				material={materials.Wolf3D_Eye}
				skeleton={nodes.EyeRight.skeleton}
				morphTargetDictionary={nodes.EyeRight.morphTargetDictionary}
				morphTargetInfluences={nodes.EyeRight.morphTargetInfluences}
			/>
			<skinnedMesh
				name="Wolf3D_Head"
				geometry={nodes.Wolf3D_Head.geometry}
				material={materials.Wolf3D_Skin}
				skeleton={nodes.Wolf3D_Head.skeleton}
				morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary}
				morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences}
			/>
			<skinnedMesh
				name="Wolf3D_Teeth"
				geometry={nodes.Wolf3D_Teeth.geometry}
				material={materials.Wolf3D_Teeth}
				skeleton={nodes.Wolf3D_Teeth.skeleton}
				morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary}
				morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences}
			/>
		</group>
	);
}

useGLTF.preload("/models/6505ad3b7a4b5e00b4da04e8.glb");