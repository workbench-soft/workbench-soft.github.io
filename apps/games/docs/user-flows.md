## Start building in Kinetic

1. Open Kinetic for the first time. Pick a workshop, lesson or setting as soon as the main menu appears. Campaigns and Challenges load missions when opened. If the load fails, choose Reload in that section or go back to the menu.
2. Choose **Show me how** for one-action-at-a-time practice, or **Play the campaign** for a clear level goal.
   On a compact campaign screen, tap **Parts** to open the narrow left strip, scroll the part icons and remaining stock, then select a part and place it on the canvas. Use its information action for details or expand the catalogue for filters.
3. From the main menu choose **Free workshop 2D** or **Free workshop 3D** for a blank private workshop with no win condition. The header confirms the actual physics mode. For an all-3D campaign choose **Into the Depth**. Select **Add parts**, then a part and its position on the scene (or Place at centre). In 3D, select the placed part and drag its X, Y or Z handle; the other two coordinates stay fixed. Change projection if an axis is hidden.
4. Alternatively choose a working example. Run it, pause it, reset it, then move or reconnect its parts.
5. Reopen the chooser with **Help**. Existing room, invitation and saved-project links bypass onboarding.

Example workshops are copied into new rooms. A failed room request keeps the current design in place.

# User flows

## Set Kinetic sound

1. Open the note button in the menu or workshop to reveal the music slider and mute toggle.
2. Open an authored campaign to hear its own rotating playlist. Free workshops retain their existing playlist. Moving between missions in one campaign keeps the music playing; switching campaigns fades into the new playlist.
3. Open Sound in the inspector to set Master and Effects. Use Preview sound to hear those levels while editing or paused.
4. Use the mute toggle to silence music or restore the previous music level.
5. Reload to restore the settings. A gesture can be required before the browser plays audio.

When sound effects fail to start, use Retry in the inspector. See the
[sound guide](kinetic-audio.md) for browser and offline behaviour.

## Control a Kinetic friction clutch

1. Open Free workshop and place a friction clutch from Power.
2. Connect the motor through the clutch to a receiver using the part picker.
3. Wire a manual switch to the clutch and set the torque in the inspector.
4. Run and switch ON. The load accelerates within the torque limit.
5. Switch OFF to release the belts. Reset returns to the saved design.

The same controls support keyboard and touch. A room reload retains the
kind, torque and connections. The [friction-clutch guide](kinetic-friction-clutches.md)
explains overload, belt ratios and the learning missions.

## Start a room

```mermaid
flowchart LR
  A[/games/ or a game page/] --> B[Create a room]
  B --> C[/games/r/CODE/]
  C --> D{Joined in this tab?}
  D -- no --> E[Tap an animal, a name and language optional]
  D -- yes --> F[Lobby]
  E --> F
```

1. The person opens `/games/`, `/games/ru/` or a game page.
2. They press "Create a room". The page makes a 6 letter code and opens `/games/r/CODE`.
3. Each new tab shows 12 animals with the saved one picked, a name field and a language picker, the host included. A tap on an animal or Join joins. A reload in the same tab goes straight in.
4. The lobby shows the invite link with Copy and Share buttons. The room code in the header copies it in every phase. Change on the own row opens the join screen again.

## Join by link or code

1. A friend opens the link from a chat. Or they type the code on `/games/` under "Have a room code?".
2. They tap an animal and land in the lobby. The host sees them in the player list.

## Guess the drawing

```mermaid
flowchart LR
  L[Lobby] -->|host starts| C[Artist picks a word]
  C --> D[Artist draws, others guess]
  D -->|kids mode| P[Guessers tap 1 of 4 pictures]
  P -->|wrong| P
  P -->|right| T
  D -->|all guessed or time up| T[The word and the points]
  T -->|more turns| C
  T -->|last turn| R[Results]
  R -->|play again| C
  R -->|lobby| L
```

1. The host picks "Guess the drawing" and presses Play. "For little ones" is on unless the host clears it. With it off, Settings offers the word level: Easy, Medium or Hard.
2. The artist sees 3 words, each with a picture and a speaker button, and picks one within 15 seconds, or 30 in kids mode.
3. The artist draws with the pen, the eraser, the fill and the line, arrow, rectangle and circle shapes. A shape follows the drag and lands when the finger lifts. Shift snaps it, Alt draws it from the centre. The guessers see the word as blanks, and its letters open one by one over the turn, up to half of them. In kids mode the page reads the word aloud and the guessers tap one of 4 pictures. A wrong picture greys out. The chat takes typed guesses in both modes.
4. A right guess plays a chime and confetti for the guesser.
5. A right guess earns points and hides the word from the chat. A near guess shows "close" to its writer.
6. The turn ends when everyone guessed or the time ran out. The word and the points, or stars in kids mode, show for 6 seconds.
7. After the last round the results list the players by score.

## Drawing telephone

```mermaid
flowchart LR
  L[Lobby] --> W[Everyone writes a phrase]
  W --> D[Draw the phrase you got]
  D --> S[Describe the drawing you got]
  S -->|more steps| D
  S -->|last step| A[Album: the host shows each story]
  A --> L
```

1. Everyone writes a phrase, or takes one from "Give me an idea".
2. Each step hands the last entry to the next player. They draw a phrase or describe a drawing.
3. When the time runs out, the page sends what the player has so far.
4. The album shows each story one step at a time when the host presses Next.

## Clue duel

```mermaid
flowchart LR
  L[Lobby: pick teams] --> C[Clue givers type a clue]
  C --> G[Teams pick 2 words and lock in]
  G --> V[Reveal: targets and points]
  V -->|more rounds| C
  V -->|last round| R[Results: the winning team]
```

1. Players join the red or the blue team in the lobby. The host can shuffle them.
2. Each clue giver sees 2 marked words on the board and types a one word clue.
3. Both clues show to everyone. Each team picks 2 words and locks them in.
4. The reveal colors each team's words and shows the round's points.

## In the Android and iOS apps

1. The app opens on the games home page from its own files.
2. Creating a room opens the room page inside the app. The invite link points at games.workbench-soft.com, so friends without the app join in the browser.
3. An AdMob banner shows in the lobby and on the results, and hides during play.
