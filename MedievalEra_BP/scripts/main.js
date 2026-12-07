import { world, system } from "@minecraft/server";

const NOTIFICATION_PREFIX = "§6[Medieval Era]§r ";

// Broadcast a message in the chat to every player.
function announce(message) {
  world.sendMessage(NOTIFICATION_PREFIX + message);
}

// Medieval names given to spawned villagers and townsfolk.
const PEASANT_NAMES = [
  "Aldric", "Berta", "Cedric", "Edmund", "Gwen", "Harold", "Isolde", "Osric"
];

// Give a spawned peasant a medieval name so the world feels alive.
function namePeasant(entity) {
  const name = PEASANT_NAMES[Math.floor(Math.random() * PEASANT_NAMES.length)];
  try {
    entity.nameTag = name;
  } catch (error) {
    // Naming is optional; ignore worlds that do not allow it.
  }
}

// When a peasant spawns, name it after a medieval villager.
world.afterEvents.entitySpawn.subscribe((event) => {
  const entity = event.entity;
  if (entity.typeId === "medievalera:peasant") {
    namePeasant(entity);
  }
});

// Medieval tip shown once to each player when they join the world.
const greetedPlayers = new Set();

world.afterEvents.playerSpawn.subscribe((event) => {
  const player = event.player;
  if (event.initialSpawn && !greetedPlayers.has(player.id)) {
    greetedPlayers.add(player.id);
    system.run(() => {
      player.sendMessage(
        NOTIFICATION_PREFIX + "Welcome to the Medieval Era! Knights patrol the plains, bandits hide in the forests."
      );
    });
  }
});

// Announce the first spawn of a medieval mob so players know the add-on works.
let announcedFirstSpawn = false;

system.runInterval(() => {
  if (announcedFirstSpawn) return;
  for (const player of world.getAllPlayers()) {
    const nearby = player.dimension.getEntities({
      location: player.location,
      maxDistance: 48,
      families: ["medieval"]
    });
    if (nearby.length > 0) {
      announcedFirstSpawn = true;
      announce("Medieval life has arrived in your world!");
      break;
    }
  }
}, 200);
