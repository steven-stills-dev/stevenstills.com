export async function goFishing(world, openLake) {
  const lake = openLake();  // starts the fishing
  world.paused = true;      // your loop has to check this
  world.controls = false;   // the lake has the button now
  try {
    const fish = await lake.result; // null if it got away
    if (fish) world.bag.push(fish);
    world.save();
  } finally { // even if the saving fails
    await lake.close(); // shows the catch for a second first
    world.controls = true;
    world.paused = false;
  }
}
