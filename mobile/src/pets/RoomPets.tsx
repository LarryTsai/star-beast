import { useState } from "react";
import { Pressable } from "react-native";
import Animated from "react-native-reanimated";
import { pickLine, type Line } from "@game/engine/dialogue-engine/lines";
import { newestPets, petById } from "@game/features/pets/pets";
import type { PetRecord } from "@game/shared/types/game";
import { motion, play, useStill } from "../motion";
import { PetFigure } from "./PetFigure";

/** 地板上的位置：x 為中心、y 為底部，皆為房間寬高的百分比；精靈站中間，小寵物圍在旁邊 */
const SPOTS = [
  { x: 30, y: 97 },
  { x: 70, y: 97 },
  { x: 18, y: 88 },
  { x: 82, y: 88 },
  { x: 40, y: 100 },
  { x: 60, y: 100 },
];

const HOP = motion({ 40: { y: -34 } }, { ms: 520, curve: "ease-out" });

interface Props {
  pets: readonly PetRecord[];
  room: { width: number; height: number };
  onTalk(line: Line): void;
}

/** 「我的家」裡，最近孵出來的小寵物在地板上 */
export function RoomPets({ pets, room, onTalk }: Props) {
  const size = Math.min(room.width, room.height) * 0.2;
  return (
    <>
      {newestPets(pets, SPOTS.length).map((record, place) => (
        <RoomPet key={record.egg} record={record} spot={SPOTS[place]!} size={size} room={room} onTalk={onTalk} />
      ))}
    </>
  );
}

function RoomPet({
  record,
  spot,
  size,
  room,
  onTalk,
}: {
  record: PetRecord;
  spot: { x: number; y: number };
  size: number;
  room: { width: number; height: number };
  onTalk(line: Line): void;
}) {
  const still = useStill();
  const [hops, setHops] = useState(0);
  const pet = petById(record.petId);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pet?.name}
      style={{
        position: "absolute",
        left: (room.width * spot.x) / 100 - size / 2,
        top: (room.height * spot.y) / 100 - size,
        zIndex: Math.round(spot.y),
      }}
      onPress={() => {
        setHops((n) => n + 1);
        onTalk(Math.random() < 0.5 && pet ? { id: `pet-${pet.id}`, text: pet.name } : pickLine("petHello"));
      }}
    >
      <Animated.View style={still || hops === 0 ? undefined : play(HOP, hops)}>
        <PetFigure petId={record.petId} size={size} />
      </Animated.View>
    </Pressable>
  );
}
