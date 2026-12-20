# Detailed 3D interior design prompt

## Brief

Act as a commercial interior architect, hospitality designer, 3D environment artist and game interaction designer.
Design every portfolio building as a functional place with recognizable activities and a clear spatial identity.
Use the existing tile coordinates and source data as the starting plan.
Treat the specifications below as art direction for further iteration where a feature has not yet been implemented.
Keep the visitor route readable on a phone and preserve the fixed interior camera.

## Coordinate convention

The origin is the northwest corner of each room.
Tile X increases toward the east and tile Y increases toward the south.
The renderer maps tile Y to the 3D Z axis.
Use the blueprint dimensions, spawn tile, exit tile and station actions in `src/data/interiors.ts`.
Use `src/data/interiorDesign.ts` for shared partition and NPC activity definitions.
Keep a clear opening in every enclosed room and mark solid partitions in the collision grid.
Place furniture on its assigned tile and account for its full visual footprint.
Keep elevator shafts aligned across floors and leave their approach clear.

## Rendering direction

Use physically lit, stylized 3D geometry with restrained material variation.
Batch static pieces by geometry and use shared materials.
Render contact shadows beneath furniture and people.
Use a warm directional key with a cool ambient fill.
Keep the night palette legible and reserve strong accents for functional lighting.
Use a fixed camera that fits the entire room between the HUD regions.
Avoid rendering expensive real-time shadow maps on mobile.
Keep station labels readable and avoid covering the player or a doorway.

## People and activities

Assign each person a role, a distinct outfit and an activity.
Seat people at their actual work surfaces and orient them toward the task.
Give a standing barista an apron and place them on the service side.
Give a presenter a clear sightline to the conference display.
Use a small set of reusable poses with individual accessories.
Animate walking only when the simulation moves the character.
Keep idle motion restrained and preserve interaction positions.
Avoid placing a chair, desk or partition across a necessary route.

## Review procedure

Review each room from its entrance and from the fixed camera.
Check that every station remains reachable.
Check that seated NPCs can be approached.
Inspect the room at desktop and compact viewport sizes.
Check day and night lighting and confirm labels remain readable.
Run typecheck, tests and the production build after implementation.

## Room specifications

## About Loft · Floor 1

### Entry threshold

#### Placement

South center around the exit tile.

#### Walls and enclosure

Low side returns with an open center.

#### Floor and finish

Warm oak border around a neutral tile field.

#### Lighting

Two warm sconces on the entrance wall.

#### Furniture

A narrow console against the west return.

#### Objects and equipment

A shallow tray and a folded visitor guide.

#### People and activity

The host greets arrivals from beside the console.

#### Circulation

Keep the central approach clear to the bio desk.

#### Interaction

Return to the city at the threshold.

### Bio desk

#### Placement

West-center at the existing bio station.

#### Walls and enclosure

A walnut backing panel behind the desk.

#### Floor and finish

A muted blue inset under the chair.

#### Lighting

A small task light directed onto the desktop.

#### Furniture

A 1.2 m desk with a modest upholstered chair.

#### Objects and equipment

An open notebook and a framed portrait.

#### People and activity

The host reviews the introduction before greeting visitors.

#### Circulation

Leave the east side of the chair accessible.

#### Interaction

Open the biography from the desk.

### Résumé terminal

#### Placement

North center at the CV station.

#### Walls and enclosure

A recessed slate panel between two windows.

#### Floor and finish

Continue the oak finish through the aisle.

#### Lighting

A diffused strip above the terminal.

#### Furniture

A standing kiosk with a slim monitor and shelf.

#### Objects and equipment

A document tray and a small indicator lamp.

#### People and activity

A visitor checks the screen while standing to one side.

#### Circulation

Keep the screen visible from the entrance.

#### Interaction

Open the résumé at the terminal.

### Reading nook

#### Placement

Southwest near the sofas.

#### Walls and enclosure

A low bookcase on the west wall.

#### Floor and finish

A woven rug beneath the seating group.

#### Lighting

A shaded floor lamp beside the sofa.

#### Furniture

Two compact sofas facing a low table.

#### Objects and equipment

A paperback and a ceramic cup on the table.

#### People and activity

A visitor reads with their feet under the table.

#### Circulation

Leave a clear route around the rug.

#### Interaction

Use the guide to return to the main stations.

### Lift lobby

#### Placement

East side at the existing shaft.

#### Walls and enclosure

Brushed steel doors in a dark frame.

#### Floor and finish

A flush contrasting threshold strip.

#### Lighting

A small amber floor indicator.

#### Furniture

A wall rail and a shallow planter.

#### Objects and equipment

A compact floor directory beside the doors.

#### People and activity

The host points toward the lift when asked.

#### Circulation

Keep the shaft approach free of furniture.

#### Interaction

Travel to Floor 2 using the elevator.

## About Loft · Floor 2

### Arrival landing

#### Placement

East at the aligned shaft.

#### Walls and enclosure

Match the Floor 1 steel frame.

#### Floor and finish

Continue the same oak at the landing.

#### Lighting

A soft amber arrival light.

#### Furniture

A wall rail outside the door swing.

#### Objects and equipment

A small Floor 2 directory.

#### People and activity

A visitor steps out and faces the room.

#### Circulation

Leave two tiles clear in front of the doors.

#### Interaction

Return to Floor 1 through the lift.

### Facts display

#### Placement

Northwest at the facts station.

#### Walls and enclosure

A warm plaster panel with a narrow rail.

#### Floor and finish

A small neutral inset beneath the display.

#### Lighting

A focused wall washer above the panel.

#### Furniture

A compact display pedestal.

#### Objects and equipment

A framed card and a small keepsake.

#### People and activity

A visitor pauses to read the facts.

#### Circulation

Allow a standing position south of the pedestal.

#### Interaction

Open the fun facts interaction.

### Contact display

#### Placement

North center near the contact station.

#### Walls and enclosure

A quiet oak panel with a recessed shelf.

#### Floor and finish

Continue the floor without a raised lip.

#### Lighting

A warm task light over the shelf.

#### Furniture

A shallow counter with a standing terminal.

#### Objects and equipment

A contact card and a clean pen holder.

#### People and activity

A guest reviews the contact options.

#### Circulation

Keep a clear approach from the south.

#### Interaction

Open the contact interaction.

### Conversation seating

#### Placement

South center around the existing sofas.

#### Walls and enclosure

Low dividers preserve the room sightline.

#### Floor and finish

A soft rug anchors the seating.

#### Lighting

A floor lamp warms the west seat.

#### Furniture

Two sofas and a low round table.

#### Objects and equipment

A folded magazine and two cups.

#### People and activity

Two guests face each other across the table.

#### Circulation

Leave the center aisle open to the lift.

#### Interaction

Keep the seating separate from the exit.

### Archive wall

#### Placement

Northeast along the perimeter.

#### Walls and enclosure

Walnut shelving with thin brass edges.

#### Floor and finish

A narrow darker border at the wall.

#### Lighting

Shielded shelf lighting on the upper rail.

#### Furniture

A shallow cabinet and bookcase.

#### Objects and equipment

Labeled binders and a small archive box.

#### People and activity

A visitor scans the shelves from the aisle.

#### Circulation

Keep cabinet doors out of circulation.

#### Interaction

Use the elevator for the return trip.

## Work HQ · Floor 1

### Reception

#### Placement

South center around the reception desk.

#### Walls and enclosure

A feature wall behind the desk with a restrained wordmark.

#### Floor and finish

Slate tile with a flush entrance runner.

#### Lighting

Warm downlights over the counter edge.

#### Furniture

A 2.4 m reception counter with a seated-height section.

#### Objects and equipment

A visitor tablet and a small pen tray.

#### People and activity

The receptionist stands behind the counter facing arrivals.

#### Circulation

Keep the central entry route clear.

#### Interaction

The receptionist directs visitors to the company displays.

### Company wall west

#### Placement

Northwest at the Sephora station.

#### Walls and enclosure

A dark feature panel with the company mark.

#### Floor and finish

Charcoal tile with a narrow accent border.

#### Lighting

A focused wash across the nameplate.

#### Furniture

A desk-height display with a slim screen.

#### Objects and equipment

A dated nameplate and one document folder.

#### People and activity

A visitor reads the Sephora experience card.

#### Circulation

Leave room for a visitor south of the display.

#### Interaction

Open the Sephora experience.

### Company wall center

#### Placement

North center around DashClicks.

#### Walls and enclosure

A neutral panel with a separate logo plaque.

#### Floor and finish

Continue the charcoal floor field.

#### Lighting

A recessed strip under the wall rail.

#### Furniture

A compact display desk with a monitor.

#### Objects and equipment

A dated label and a small reference binder.

#### People and activity

A visitor compares the role dates.

#### Circulation

Keep a clear cross aisle behind reception.

#### Interaction

Open the DashClicks experience.

### Company wall east

#### Placement

Northeast around ResourcePlan.

#### Walls and enclosure

A slate panel with a copper accent edge.

#### Floor and finish

A subtle inset marks the display bay.

#### Lighting

A narrow wall washer over the plaque.

#### Furniture

A display desk with a stable base.

#### Objects and equipment

A dated card and a closed notebook.

#### People and activity

A guest reads the ResourcePlan summary.

#### Circulation

Preserve the elevator approach on the east.

#### Interaction

Open the ResourcePlan experience.

### Secondary displays

#### Placement

Midroom at ZeltaLabs and DeMons.

#### Walls and enclosure

Low panels preserve sightlines to the north.

#### Floor and finish

Keep the gap between desks flush.

#### Lighting

Small task lamps illuminate the labels.

#### Furniture

Two distinct desks with different screen stands.

#### Objects and equipment

A mug on one desk and a folder on the other.

#### People and activity

Visitors compare the two earlier roles.

#### Circulation

Leave the cross aisle between the desks open.

#### Interaction

Open each matching experience from its desk.

## Work HQ · Floor 2

### Manager cabin

#### Placement

Northwest within tiles 3 to 8 and rows 3 to 7.

#### Walls and enclosure

Oak feature wall and framed glass sides with a south opening.

#### Floor and finish

A charcoal rug inset beneath the desk.

#### Lighting

A warm desk lamp and soft perimeter lighting.

#### Furniture

A 1.8 m executive desk with a high-backed chair.

#### Objects and equipment

A closed folio, pen tray, mug and angled laptop.

#### People and activity

The manager sits facing the cabin entrance reviewing notes.

#### Circulation

Leave the southeast opening clear for access.

#### Interaction

Visitors can approach the manager without crossing the desk.

### Backend cubicle

#### Placement

Center bay around tile 11 row 8.

#### Walls and enclosure

A low blue acoustic panel behind the screen.

#### Floor and finish

A carpet inset below the chair.

#### Lighting

A cool task light beside the monitor.

#### Furniture

A compact desk with a dual-screen stand.

#### Objects and equipment

A keyboard, terminal notes and a water bottle.

#### People and activity

The engineer sits typing with headphones on.

#### Circulation

Keep the south side clear for chair movement.

#### Interaction

The engineer discusses API work when approached.

### Design cubicle

#### Placement

Center bay around tile 15 row 8.

#### Walls and enclosure

A muted rose panel separates the desk from its neighbor.

#### Floor and finish

A matching carpet inset under the chair.

#### Lighting

A neutral adjustable task lamp.

#### Furniture

A wide desk with a tilted drawing display.

#### Objects and equipment

Color swatches, a stylus and a sketchbook.

#### People and activity

The designer works seated and gestures at a layout.

#### Circulation

Keep the aisle between cubicle rows open.

#### Interaction

The designer shares a short design update.

### Research and operations bay

#### Placement

Center south at rows 11 and 12.

#### Walls and enclosure

Separate ochre and green low panels behind each desk.

#### Floor and finish

Dark carpet with a clear central aisle.

#### Lighting

Independent monitor glow at each workstation.

#### Furniture

Two desks with different monitor arrangements.

#### Objects and equipment

A notebook for research and a status panel for operations.

#### People and activity

The researcher checks evaluations while operations monitors deployments.

#### Circulation

Leave a clear path to the east lift.

#### Interaction

Each employee explains their own activity.

### Conference room

#### Placement

Northeast inside the framed glass enclosure.

#### Walls and enclosure

Slate north wall with glass sides and a south doorway.

#### Floor and finish

A restrained rectangular carpet inset.

#### Lighting

A ceiling projector aligned to the north display.

#### Furniture

A 2.4 m oval table with four seats around it.

#### Objects and equipment

A display, projector, microphones and note pads.

#### People and activity

The speaker stands while the PM and architect sit reviewing slides.

#### Circulation

Keep the southeast doorway and chair clearance open.

#### Interaction

Visitors can walk through the opening to observe.

### Pantry and utility

#### Placement

Southwest pantry and southeast print alcove.

#### Walls and enclosure

A washable backsplash behind the coffee station.

#### Floor and finish

A small warm tile inset by the pantry.

#### Lighting

Task lighting over the coffee machine.

#### Furniture

An espresso unit, water cooler and separate printer shelf.

#### Objects and equipment

Cups, a drip tray and paper stacks.

#### People and activity

A colleague stands making coffee during a break.

#### Circulation

Keep the utility path away from the lift doors.

#### Interaction

Use the aligned elevator for the return to Floor 1.

## Skills Lab · Floor 1

### Language station

#### Placement

Northwest at the language display.

#### Walls and enclosure

Slate panels with thin blue separators.

#### Floor and finish

A dark resilient floor beneath the bay.

#### Lighting

A cool strip over the display.

#### Furniture

A compact terminal on a low plinth.

#### Objects and equipment

A keyboard and a language reference card.

#### People and activity

A visitor reads the language list.

#### Circulation

Leave a standing area south of the terminal.

#### Interaction

Open the languages skill detail.

### Fullstack station

#### Placement

North center-west at the stack display.

#### Walls and enclosure

A framed panel with a simple system diagram.

#### Floor and finish

Continue the dark floor through the aisle.

#### Lighting

A controlled blue screen wash.

#### Furniture

A standing terminal with a narrow shelf.

#### Objects and equipment

A small diagram card and input pad.

#### People and activity

The guide checks the display with a visitor.

#### Circulation

Keep adjacent terminals visually separate.

#### Interaction

Open the fullstack skill detail.

### AI station

#### Placement

North center-east at the AI display.

#### Walls and enclosure

A violet panel with a fine grid inset.

#### Floor and finish

A flush violet border around the display.

#### Lighting

A focused light above the screen.

#### Furniture

A terminal with a recessed display frame.

#### Objects and equipment

A small diagram of the agent flow.

#### People and activity

A visitor traces the flow on the screen.

#### Circulation

Preserve the center cross aisle.

#### Interaction

Open the AI and agents detail.

### Data and cloud station

#### Placement

Northeast at the cloud display.

#### Walls and enclosure

A green-accented panel beside the server bay.

#### Floor and finish

A dark floor with a narrow service border.

#### Lighting

Shielded light along the server side.

#### Furniture

A terminal with an adjacent rack.

#### Objects and equipment

A labeled patch panel and a service diagram.

#### People and activity

A guide checks the rack status.

#### Circulation

Leave access to the rack and elevator.

#### Interaction

Open the data and cloud detail.

### Lift and discussion area

#### Placement

Southeast near the lift and seating.

#### Walls and enclosure

A low rail behind the lounge seats.

#### Floor and finish

A subdued rug beneath the meeting seats.

#### Lighting

A warm lamp contrasts with the cool screens.

#### Furniture

A compact meeting table and aligned lift.

#### Objects and equipment

A closed notebook and two cups.

#### People and activity

The guide explains the route to Floor 2.

#### Circulation

Keep the lift approach clear.

#### Interaction

Open the dedicated full-floor skills view through the lift.

## Skills Lab · Floor 2

### Full-floor view

#### Placement

Entire dedicated React skills view.

#### Walls and enclosure

Use the view container as the visual boundary.

#### Floor and finish

A consistent background across all categories.

#### Lighting

Maintain high text contrast in both themes.

#### Furniture

A responsive category layout.

#### Objects and equipment

Category names and skill labels from portfolio data.

#### People and activity

No additional walkable NPC is needed here.

#### Circulation

Allow natural page scrolling within the view.

#### Interaction

Provide the Elevator to F1 control.

### Category navigation

#### Placement

Top of the dedicated view.

#### Walls and enclosure

Separate the header from category content.

#### Floor and finish

Use a restrained surface behind navigation.

#### Lighting

Keep the header readable on compact screens.

#### Furniture

A clear title and return control.

#### Objects and equipment

A short explanation of the skill categories.

#### People and activity

The visitor scans available categories.

#### Circulation

Keep the return control reachable.

#### Interaction

Return to the aligned Floor 1 elevator.

### Languages section

#### Placement

First category group in the view.

#### Walls and enclosure

A distinct section boundary.

#### Floor and finish

Use consistent card surfaces.

#### Lighting

Keep label contrast independent of color.

#### Furniture

A wrapping list of language tags.

#### Objects and equipment

TypeScript, JavaScript and Python from the source data.

#### People and activity

A visitor compares language experience.

#### Circulation

Allow wrapping on narrow screens.

#### Interaction

Keep each category readable without hover.

### Systems sections

#### Placement

Middle of the dedicated view.

#### Walls and enclosure

Separate product and AI categories clearly.

#### Floor and finish

Continue the same card spacing.

#### Lighting

Use modest accent color per category.

#### Furniture

Responsive groups of skill tags.

#### Objects and equipment

Framework names from the portfolio source.

#### People and activity

A visitor reviews the stack and AI tools.

#### Circulation

Avoid horizontal scrolling on mobile.

#### Interaction

Preserve the existing category content.

### Platform sections

#### Placement

Lower portion of the dedicated view.

#### Walls and enclosure

Separate data and infrastructure groups.

#### Floor and finish

Use the same surface treatment as other sections.

#### Lighting

Ensure small labels remain legible.

#### Furniture

A responsive list of platform skills.

#### Objects and equipment

Database and deployment names from source data.

#### People and activity

A visitor finishes reviewing the stack.

#### Circulation

Keep the return action available at the end.

#### Interaction

Close the view and arrive at Floor 1.

## Projects Studio

### Entry gallery

#### Placement

South center at the entrance.

#### Walls and enclosure

Dark gallery walls with a clear opening.

#### Floor and finish

A flush entry mat in a neutral tone.

#### Lighting

A narrow warm wash near the threshold.

#### Furniture

A slim welcome rail beside the door.

#### Objects and equipment

A small gallery directory.

#### People and activity

The curator greets visitors from the aisle.

#### Circulation

Keep the main sightline to the exhibits clear.

#### Interaction

Return to the city from the threshold.

### Digital exhibits west

#### Placement

Northwest at the portfolio display.

#### Walls and enclosure

A low glass divider at the west edge.

#### Floor and finish

A subtle inset under the exhibit.

#### Lighting

A focused gallery spotlight.

#### Furniture

A stable pedestal supporting a screen.

#### Objects and equipment

A small title plate and source note.

#### People and activity

A visitor studies the portfolio exhibit.

#### Circulation

Leave a clear viewing distance south of the screen.

#### Interaction

Open the portfolio project.

### Triage exhibit

#### Placement

North center at the triage display.

#### Walls and enclosure

A neutral backing wall with a magenta edge.

#### Floor and finish

Continue the dark gallery floor.

#### Lighting

A narrow light aimed at the screen.

#### Furniture

A screen on a distinct plinth.

#### Objects and equipment

A compact flow diagram beside the display.

#### People and activity

The curator points out the triage sequence.

#### Circulation

Keep the aisle between exhibits open.

#### Interaction

Open the triage project.

### Docs exhibit

#### Placement

Northeast at the sync display.

#### Walls and enclosure

A glazed divider at the east edge.

#### Floor and finish

A restrained violet floor inset.

#### Lighting

A soft overhead wash on the screen.

#### Furniture

A display stand with a cable enclosure.

#### Objects and equipment

A small diagram of the document flow.

#### People and activity

A visitor reads the sync description.

#### Circulation

Leave room for two people to stand.

#### Interaction

Open the docs sync project.

### Studio table and archive

#### Placement

Midroom near the voice and gallery stations.

#### Walls and enclosure

Low dividers preserve views across the room.

#### Floor and finish

A warm inset beneath the studio desk.

#### Lighting

A task light on the work surface.

#### Furniture

A desk and a separate trophy display.

#### Objects and equipment

A closed notebook and a small reference card.

#### People and activity

The curator checks the exhibit arrangement.

#### Circulation

Keep the center aisle connected to the entrance.

#### Interaction

Open the voice project or full gallery.

## Arcade Hall

### Machine row west

#### Placement

Northwest at Snake and Memory Match.

#### Walls and enclosure

Dark acoustic panels behind the machines.

#### Floor and finish

A muted patterned tile field.

#### Lighting

Green and pink marquee accents.

#### Furniture

Two upright cabinets with control decks.

#### Objects and equipment

A joystick and distinct button colors.

#### People and activity

A player studies the first cabinet.

#### Circulation

Leave room behind the player.

#### Interaction

Open the matching arcade game.

### Machine row center

#### Placement

North center at Space Shooter.

#### Walls and enclosure

A dark display panel behind the cabinet.

#### Floor and finish

Keep the floor flush between machines.

#### Lighting

A cyan edge light around the marquee.

#### Furniture

An upright cabinet with a broad control deck.

#### Objects and equipment

A small score plate below the screen.

#### People and activity

A player faces the controls while playing.

#### Circulation

Leave a clear cross aisle.

#### Interaction

Open Space Shooter from the cabinet.

### Machine row east

#### Placement

Northeast at Flapper and Platformer.

#### Walls and enclosure

A matching acoustic panel with violet trim.

#### Floor and finish

Continue the tile pattern without a step.

#### Lighting

Soft violet and amber marquee lights.

#### Furniture

Two cabinets with different screen artwork.

#### Objects and equipment

A joystick and small instruction plates.

#### People and activity

The host checks the row between sessions.

#### Circulation

Keep the east aisle clear.

#### Interaction

Open either game from its cabinet.

### Prize counter

#### Placement

Center at the prize station.

#### Walls and enclosure

A shallow display backing behind the counter.

#### Floor and finish

A small inset beneath the counter.

#### Lighting

A warm highlight on the trophy.

#### Furniture

A compact counter with a trophy case.

#### Objects and equipment

A polished trophy and a printed free-play note.

#### People and activity

The host explains free play to visitors.

#### Circulation

Allow an approach from the south.

#### Interaction

Open the full arcade hub.

### Lounge seats

#### Placement

Southwest and southeast around existing sofas.

#### Walls and enclosure

Low boundaries keep the entrance visible.

#### Floor and finish

Two subdued seating insets.

#### Lighting

A soft lamp beside each group.

#### Furniture

Separate sofas and small side tables.

#### Objects and equipment

A cup holder and a folded guide.

#### People and activity

A visitor waits while a machine is occupied.

#### Circulation

Keep the central exit aisle clear.

#### Interaction

Leave the seating free of interaction blockers.

## Education Hall · Floor 1

### School display west

#### Placement

Northwest at the Hind Zinc station.

#### Walls and enclosure

Warm plaster with a framed school plaque.

#### Floor and finish

A terracotta border around the bay.

#### Lighting

A warm wall wash over the plaque.

#### Furniture

A low display board on a sturdy stand.

#### Objects and equipment

A class 10 timeline card.

#### People and activity

A visitor reads the school timeline.

#### Circulation

Keep the west aisle clear.

#### Interaction

Open the education timeline.

### School display center

#### Placement

North center at the Shiv Jyoti station.

#### Walls and enclosure

A separate framed panel with a brass edge.

#### Floor and finish

A flush neutral floor inset.

#### Lighting

A diffused light over the timeline.

#### Furniture

A classroom-style display board.

#### Objects and equipment

A class 12 timeline card.

#### People and activity

The guide explains the transition between schools.

#### Circulation

Leave a clear standing position.

#### Interaction

Open the education timeline.

### College display east

#### Placement

Northeast at the degree station.

#### Walls and enclosure

A warm academic panel with a restrained crest.

#### Floor and finish

A narrow floor border distinguishes the bay.

#### Lighting

A focused light on the degree display.

#### Furniture

A stable pedestal with a framed card.

#### Objects and equipment

The B.Tech CCE dates from the source data.

#### People and activity

A visitor reads the degree information.

#### Circulation

Keep the elevator path open.

#### Interaction

Open the degree information.

### Reading seats

#### Placement

Southwest near the book table.

#### Walls and enclosure

A shallow shelf along the wall.

#### Floor and finish

A soft rug beneath the sofa.

#### Lighting

A shaded lamp beside the seating.

#### Furniture

A reading table and compact sofa.

#### Objects and equipment

A paperback, pencil and note pad.

#### People and activity

A guest sits briefly to review notes.

#### Circulation

Leave room around the seating group.

#### Interaction

Continue toward the library lift.

### Library lift

#### Placement

East near the existing elevator.

#### Walls and enclosure

A brushed steel frame aligned with Floor 2.

#### Floor and finish

A flush threshold in contrasting tile.

#### Lighting

A small amber floor indicator.

#### Furniture

A narrow directory beside the door.

#### Objects and equipment

A Floor 2 library sign.

#### People and activity

The guide directs visitors to the library.

#### Circulation

Keep the lift landing clear.

#### Interaction

Travel to the reading hall.

## Library · Floor 2

### West shelves

#### Placement

Northwest along the wall.

#### Walls and enclosure

Oak shelving with visible shelf edges.

#### Floor and finish

Warm wood planks run parallel to the wall.

#### Lighting

Shielded shelf lights illuminate book spines.

#### Furniture

Shallow bookcases with stable bases.

#### Objects and equipment

Varied books arranged by height.

#### People and activity

A reader browses the lower shelf.

#### Circulation

Leave an aisle between the shelves and tables.

#### Interaction

Keep the west shelf accessible.

### East shelves

#### Placement

Northeast along the wall.

#### Walls and enclosure

Matching oak with a darker back panel.

#### Floor and finish

Continue the wood without a raised edge.

#### Lighting

A soft upper shelf wash.

#### Furniture

Two separate bookcases.

#### Objects and equipment

A small index card and a few reference volumes.

#### People and activity

A student checks a reference volume.

#### Circulation

Keep the east approach to the lift clear.

#### Interaction

Use the elevator to return to Floor 1.

### Northwest study table

#### Placement

West center at the first table.

#### Walls and enclosure

An open aisle beside the shelf wall.

#### Floor and finish

A small woven mat beneath the chair.

#### Lighting

A focused reading lamp on the table.

#### Furniture

A 1.5 m shared table with separate seats.

#### Objects and equipment

An open book and a pencil.

#### People and activity

The reader sits facing the table.

#### Circulation

Leave chair clearance behind the reader.

#### Interaction

Visitors may approach from the aisle.

### Northeast study table

#### Placement

East center at the second table.

#### Walls and enclosure

A low shelf avoids blocking sightlines.

#### Floor and finish

The same warm floor continues.

#### Lighting

A neutral task light illuminates notes.

#### Furniture

A table with a compact chair.

#### Objects and equipment

A notebook and two stacked books.

#### People and activity

The student writes notes while seated.

#### Circulation

Keep the central aisle open.

#### Interaction

Approach the student without blocking the lift.

### South study tables

#### Placement

Southwest and southeast at the remaining tables.

#### Walls and enclosure

Keep the south wall low and open.

#### Floor and finish

A muted inset defines each table group.

#### Lighting

Small lamps provide local light.

#### Furniture

Two separate reading tables and chairs.

#### Objects and equipment

A reference book and a closed laptop.

#### People and activity

The researcher reads and turns a page.

#### Circulation

Maintain the exit and lift routes.

#### Interaction

Return to the campus hall by elevator.

## Hobbies Lounge

### Music corner

#### Placement

Northwest at the vinyl station.

#### Walls and enclosure

A warm acoustic panel behind the turntable.

#### Floor and finish

A small woven rug beneath the console.

#### Lighting

A shaded lamp lights the records.

#### Furniture

A low console with a turntable.

#### Objects and equipment

A record sleeve and headphones.

#### People and activity

A guest selects a record to play.

#### Circulation

Keep the aisle to the chai bar open.

#### Interaction

Open the music hobbies interaction.

### Chai bar

#### Placement

North center at the chai station.

#### Walls and enclosure

A warm tile backsplash behind the bar.

#### Floor and finish

A terracotta inset beneath the counter.

#### Lighting

Pendant lights above the service edge.

#### Furniture

A compact bar with a stable work surface.

#### Objects and equipment

A kettle, cups and a spice tin.

#### People and activity

The host prepares chai for visitors.

#### Circulation

Leave a clear approach to the counter.

#### Interaction

Use the chai interaction for the speed boost.

### Cricket corner

#### Placement

Northeast at the cricket station.

#### Walls and enclosure

A framed sports panel on the wall.

#### Floor and finish

A muted green inset marks the corner.

#### Lighting

A focused light on the equipment.

#### Furniture

A low equipment stand.

#### Objects and equipment

A bat and a ball on the stand.

#### People and activity

A visitor examines the cricket equipment.

#### Circulation

Keep the stand clear of the aisle.

#### Interaction

Open the hobbies interaction.

### Travel display

#### Placement

Southwest at the mountain station.

#### Walls and enclosure

A framed mountain panorama on the wall.

#### Floor and finish

A neutral border beneath the display.

#### Lighting

A soft wall wash highlights the image.

#### Furniture

A slim display ledge.

#### Objects and equipment

A travel journal and a small trail map.

#### People and activity

A guest reads the travel notes.

#### Circulation

Leave the south approach clear.

#### Interaction

Open the travel hobbies details.

### Games and cinema

#### Placement

South center and east at the screens.

#### Walls and enclosure

Dark acoustic panels separate the displays.

#### Floor and finish

A low rug anchors the sofa.

#### Lighting

Screen light adds a cool edge.

#### Furniture

A console stand and a separate cinema screen.

#### Objects and equipment

Controllers and a small media shelf.

#### People and activity

Two guests watch a scene from the sofa.

#### Circulation

Keep access around both displays.

#### Interaction

Open the arcade or fun facts from the stations.

## Contact Cafe

### Entrance and queue

#### Placement

South center leading toward the bar.

#### Walls and enclosure

A glazed entrance with open circulation.

#### Floor and finish

Warm oak with a durable entry strip.

#### Lighting

Soft daylight from the entrance.

#### Furniture

A slim queue rail beside the approach.

#### Objects and equipment

A small menu stand out of the aisle.

#### People and activity

The server guides arriving guests toward the counter.

#### Circulation

Keep the central route free of chairs.

#### Interaction

Exit to the city at the doorway.

### Espresso preparation

#### Placement

Northwest behind the service counter.

#### Walls and enclosure

A washable tile backsplash with a shelf.

#### Floor and finish

A durable service floor behind the bar.

#### Lighting

Bright task light over the espresso machine.

#### Furniture

A 2.5 m back bar with grinder and espresso machine.

#### Objects and equipment

Group heads, cups, a drip tray and a milk pitcher.

#### People and activity

The barista grinds beans and steams milk between orders.

#### Circulation

Keep the service aisle behind the counter clear.

#### Interaction

The barista explains the espresso interaction.

### Order counter

#### Placement

North center at the contact station.

#### Walls and enclosure

A low oak front with vertical slats.

#### Floor and finish

A durable tile inset beneath the bar.

#### Lighting

Warm pendants light the counter edge.

#### Furniture

A 2.4 m counter with a clear handoff end.

#### Objects and equipment

A payment tablet, pastry case and clean cups.

#### People and activity

The barista takes orders while the server collects drinks.

#### Circulation

Leave a clear queue and pickup route.

#### Interaction

Open the contact form at the order station.

### Window work table

#### Placement

West at the laptop table.

#### Walls and enclosure

A glazed wall with a narrow sill.

#### Floor and finish

A warm floor inset beneath the table.

#### Lighting

Daylight falls across the laptop from the side.

#### Furniture

A 1 m round table with two compact chairs.

#### Objects and equipment

A laptop, charger and ceramic coffee cup.

#### People and activity

The developer sits typing with headphones on.

#### Circulation

Keep the chair back clear of the main aisle.

#### Interaction

The developer can discuss their work when approached.

### Creative table

#### Placement

West center at the sketch table.

#### Walls and enclosure

A quiet wall panel beside the window.

#### Floor and finish

Continue the oak flooring through the seating.

#### Lighting

A small shaded task lamp on the table.

#### Furniture

A 1 m table with a supportive chair.

#### Objects and equipment

A sketchbook, pencil and color swatches.

#### People and activity

The designer leans forward sketching a layout.

#### Circulation

Leave room for the server to pass.

#### Interaction

The designer shares what they are drawing.

### Conversation table

#### Placement

East center around the paired seats.

#### Walls and enclosure

A low divider gives the group some privacy.

#### Floor and finish

A restrained rug beneath the table.

#### Lighting

A warm pendant above the table.

#### Furniture

A 1.4 m table with two facing chairs.

#### Objects and equipment

Two different cups and a small pastry plate.

#### People and activity

Two friends face each other and talk over coffee.

#### Circulation

Keep the seats clear of the order queue.

#### Interaction

Each guest has a distinct conversation.

### Quiet reading corner

#### Placement

Far east at the reader table.

#### Walls and enclosure

A timber panel with a shallow shelf.

#### Floor and finish

A subdued woven mat under the seat.

#### Lighting

A shaded lamp illuminates the book.

#### Furniture

A compact table and a comfortable chair.

#### Objects and equipment

An open book and a half-finished espresso.

#### People and activity

The reader sits looking down at the page.

#### Circulation

Leave a clear route to the CV terminal.

#### Interaction

The reader can offer a brief greeting.

### CV terminal

#### Placement

Northeast at the résumé station.

#### Walls and enclosure

A small framed panel beside the back bar.

#### Floor and finish

Continue the floor through the approach.

#### Lighting

A modest task light on the terminal.

#### Furniture

A narrow standing kiosk.

#### Objects and equipment

A screen and a document tray.

#### People and activity

A visitor reviews the résumé option.

#### Circulation

Keep the service counter separate from the kiosk.

#### Interaction

Open the CV interaction at the terminal.


## Detailed visual production brief

The following are art-direction targets for the rendered world. Dimensions are design targets in meters. Preserve the existing interaction coordinates and validate clearances against the blueprint before changing geometry. Exterior directions include features for future visual passes where the renderer has no equivalent yet.

### About Loft F1

#### Entry

- **Location** — South center, facing the biography desk.
- **Materials** — Oak threshold and slate skirting.
- **Furniture and equipment** — Narrow console with visitor tray.
- **Activity** — Host welcomes arrivals beside console.
- **Lighting** — Two warm wall sconces.
- **Circulation** — Keep the exit tile clear.

#### Biography

- **Location** — West center at the bio station.
- **Materials** — Walnut feature wall with linen inset.
- **Furniture and equipment** — 1.2 m desk, framed portrait and open notebook.
- **Activity** — Host checks the introduction.
- **Lighting** — Shaded task light.
- **Circulation** — Approach from the east.

#### Résumé

- **Location** — North center at the CV station.
- **Materials** — Slate recess between glazed bays.
- **Furniture and equipment** — Slim standing terminal with paper shelf.
- **Activity** — Visitor reads the résumé.
- **Lighting** — Diffused overhead wash.
- **Circulation** — Leave space for one standing reader.

#### Reading nook

- **Location** — Southwest by the sofas.
- **Materials** — Warm oak floor and woven neutral rug.
- **Furniture and equipment** — Two upholstered sofas and low coffee table.
- **Activity** — Guest reads a book while another waits.
- **Lighting** — Adjustable floor lamp.
- **Circulation** — Keep the central aisle open.

### About Loft F2

#### Landing

- **Location** — East at the aligned lift shaft.
- **Materials** — Brushed steel lift surround.
- **Furniture and equipment** — Flush threshold and wall directory.
- **Activity** — Visitor steps out and checks directions.
- **Lighting** — Amber lift indicator.
- **Circulation** — Keep two tiles in front clear.

#### Facts

- **Location** — Northwest at the facts station.
- **Materials** — Warm plaster and inset walnut rails.
- **Furniture and equipment** — Compact display pedestal with framed cards.
- **Activity** — Reader compares the cards.
- **Lighting** — Narrow wall washer.
- **Circulation** — Reach the station from the south.

#### Contact

- **Location** — North center at the contact station.
- **Materials** — Pale plaster with muted green panel.
- **Furniture and equipment** — Standing counter and compact terminal.
- **Activity** — Host checks a draft message.
- **Lighting** — Soft task light.
- **Circulation** — Leave the terminal approach clear.

#### Lounge

- **Location** — South center away from the lift.
- **Materials** — Oak planks with a low pile rug.
- **Furniture and equipment** — Soft sofa and rounded side table.
- **Activity** — Guest sits with a book.
- **Lighting** — Warm floor lamp.
- **Circulation** — Keep the lift path outside the rug.

### Work HQ F1

#### Reception

- **Location** — South center facing north.
- **Materials** — Vertical walnut slats on acoustic backing.
- **Furniture and equipment** — 2.4 m reception desk with monitor and visitor book.
- **Activity** — Receptionist checks the guest list.
- **Lighting** — Warm desk lamp and wall wash.
- **Circulation** — Leave a generous approach.

#### Company wall west

- **Location** — Northwest near Sephora.
- **Materials** — Charcoal panel with restrained pink accent.
- **Furniture and equipment** — Company mark and dated role plaque.
- **Activity** — Visitor reads the role history.
- **Lighting** — Shielded wall washer.
- **Circulation** — Keep plaque below the header.

#### Company wall center

- **Location** — North center at DashClicks.
- **Materials** — Matte gray panel with a violet edge.
- **Furniture and equipment** — Dated plaque and slim display.
- **Activity** — Guest compares dates.
- **Lighting** — Recessed track light.
- **Circulation** — Maintain the cross aisle.

#### Company wall east

- **Location** — Northeast at ResourcePlan.
- **Materials** — Warm gray stone with copper trim.
- **Furniture and equipment** — Dated plaque and closed reference folder.
- **Activity** — Visitor checks the summary.
- **Lighting** — Narrow spotlight.
- **Circulation** — Leave the east lift approach open.

#### Earlier roles

- **Location** — Midroom at ZeltaLabs and DeMons.
- **Materials** — Low dividers in matching timber.
- **Furniture and equipment** — Separate desks with a notebook and a binder.
- **Activity** — Two visitors inspect different displays.
- **Lighting** — Individual desk lights.
- **Circulation** — Keep the gap between desks clear.

### Work HQ F2

#### Manager cabin

- **Location** — Northwest tiles 3–8 and rows 3–7.
- **Materials** — Oak slat wall and framed glass sides.
- **Furniture and equipment** — 1.8 by 0.8 m desk, monitor, notebook and ceramic mug.
- **Activity** — Manager reviews a budget with a pen.
- **Lighting** — Warm desk light and soft wall wash.
- **Circulation** — Open the south side of the cabin.

#### Backend cubicle

- **Location** — Center west at tile 11,8.
- **Materials** — Muted blue felt panels and black edging.
- **Furniture and equipment** — 1.5 m desk with dual monitors, keyboard and headphones.
- **Activity** — Engineer types and checks logs.
- **Lighting** — Neutral articulated task lamp.
- **Circulation** — Seat behind desk facing north.

#### Design cubicle

- **Location** — Center east at tile 15,8.
- **Materials** — Dusty rose felt with pinboard.
- **Furniture and equipment** — Drawing tablet, color swatches and a sketchpad.
- **Activity** — Designer draws with a stylus.
- **Lighting** — Warm directional task lamp.
- **Circulation** — Leave the chair pullback clear.

#### Research cubicle

- **Location** — Center west at tile 11,11.
- **Materials** — Ochre acoustic panel with oak cap.
- **Furniture and equipment** — Monitor, model notes and compact audio interface.
- **Activity** — Researcher compares experiment results.
- **Lighting** — Cool neutral task light.
- **Circulation** — Approach from the shared aisle.

#### QA cubicle

- **Location** — Center east at tile 15,11.
- **Materials** — Sage felt with graphite frame.
- **Furniture and equipment** — Status monitor, keyboard and checklist.
- **Activity** — Analyst reviews deployment checks.
- **Lighting** — Soft desk light.
- **Circulation** — Keep the east aisle clear.

#### Conference

- **Location** — Northeast around tile 21,6.
- **Materials** — Framed glass sides and dark acoustic wall.
- **Furniture and equipment** — 2.4 m oval table, six chairs, TV on north wall and ceiling projector.
- **Activity** — Presenter points at the TV while two colleagues take notes.
- **Lighting** — Dimmable linear light above table.
- **Circulation** — Leave a south opening and chair clearance.

#### Pantry

- **Location** — Southwest around tile 4,12.
- **Materials** — Washable tile and oak lower cabinets.
- **Furniture and equipment** — Coffee machine, water cooler and cups beside sink.
- **Activity** — Colleague pours coffee while another waits.
- **Lighting** — Warm undercabinet strip.
- **Circulation** — Keep the sink approach open.

### Skills Lab F1

#### Languages

- **Location** — Northwest at the languages station.
- **Materials** — Matte navy backing with amber edge.
- **Furniture and equipment** — Standing display with code examples.
- **Activity** — Visitor reads language comparisons.
- **Lighting** — Neutral wall wash.
- **Circulation** — Clear the front of the display.

#### Fullstack

- **Location** — North center west at the stack station.
- **Materials** — Slate panel with thin blue frame.
- **Furniture and equipment** — Layered interface display and small shelf.
- **Activity** — Engineer follows a request flow.
- **Lighting** — Focused display light.
- **Circulation** — Keep screens visible from the aisle.

#### AI and agents

- **Location** — North center east at the AI station.
- **Materials** — Deep violet acoustic backing.
- **Furniture and equipment** — Diagram display with distinct nodes.
- **Activity** — Analyst studies the workflow.
- **Lighting** — Soft violet accent at panel edge.
- **Circulation** — Avoid projecting light into the aisle.

#### Data and cloud

- **Location** — Northeast at the cloud station.
- **Materials** — Graphite panel with muted green trim.
- **Furniture and equipment** — Display with storage and deployment diagrams.
- **Activity** — Visitor traces the data path.
- **Lighting** — Neutral task light.
- **Circulation** — Leave the lift route clear.

### Skills Lab F2

#### Landing

- **Location** — East at the lift.
- **Materials** — Brushed steel doors and oak frame.
- **Furniture and equipment** — Small floor directory.
- **Activity** — Visitor checks the category index.
- **Lighting** — Amber status light.
- **Circulation** — Keep the shaft approach open.

#### Index

- **Location** — North center along the wall.
- **Materials** — Quiet slate with pale text.
- **Furniture and equipment** — Dedicated full-floor skills view with category sections.
- **Activity** — Reader browses the skill list.
- **Lighting** — Even screen illumination.
- **Circulation** — Preserve the elevator return control.

#### Reading area

- **Location** — West center near the index.
- **Materials** — Oak floor with neutral felt wall.
- **Furniture and equipment** — Narrow shelf for reference notes.
- **Activity** — Reader compares category descriptions.
- **Lighting** — Diffuse warm light.
- **Circulation** — Keep labels legible on a phone.

#### Return

- **Location** — Southeast at the lift control.
- **Materials** — Matching steel frame.
- **Furniture and equipment** — Single clear return control.
- **Activity** — Visitor returns to the lab.
- **Lighting** — Soft indicator light.
- **Circulation** — Avoid furniture at the threshold.

### Projects Studio

#### West exhibit

- **Location** — Northwest around the city project.
- **Materials** — Warm white plaster and dark rail.
- **Furniture and equipment** — Low plinth with a tilted digital display.
- **Activity** — Curator introduces the walkable portfolio.
- **Lighting** — Adjustable gallery spotlight.
- **Circulation** — Keep a clear viewing position.

#### Central exhibit

- **Location** — North center at the triage project.
- **Materials** — Graphite wall with narrow bronze edge.
- **Furniture and equipment** — Screen showing a concise workflow diagram.
- **Activity** — Reviewer traces the stages.
- **Lighting** — Soft wall wash.
- **Circulation** — Avoid blocking adjacent exhibits.

#### East exhibit

- **Location** — Northeast at the document pipeline.
- **Materials** — Pale concrete and muted violet panel.
- **Furniture and equipment** — Display with document stages and metadata.
- **Activity** — Reviewer compares source and output.
- **Lighting** — Directed spot above the panel.
- **Circulation** — Leave the rear edge clear.

#### South exhibits

- **Location** — South center at voice and gallery stations.
- **Materials** — Neutral oak with low dividers.
- **Furniture and equipment** — Two distinct plinths with compact displays.
- **Activity** — Builder explains the voice routing model.
- **Lighting** — Two narrow spotlights.
- **Circulation** — Keep the central route open.

### Arcade Hall

#### Classic row

- **Location** — Northwest at Snake and Memory Match.
- **Materials** — Dark indigo wall and warm trim.
- **Furniture and equipment** — Two upright cabinets with angled control decks.
- **Activity** — Player taps controls while a friend watches.
- **Lighting** — Small marquee lights.
- **Circulation** — Allow room behind players.

#### Space row

- **Location** — North center at Space Shooter.
- **Materials** — Matte navy with restrained cyan edge.
- **Furniture and equipment** — Cabinet with joystick, buttons and inset screen.
- **Activity** — Player tracks the moving target.
- **Lighting** — Soft screen glow.
- **Circulation** — Keep controls reachable.

#### Platform row

- **Location** — Northeast at Flapper and Platformer.
- **Materials** — Muted plum backing and dark trim.
- **Furniture and equipment** — Two cabinets with distinct control layouts.
- **Activity** — Player focuses on timing.
- **Lighting** — Individual marquee lighting.
- **Circulation** — Leave space for a spectator.

#### Prize counter

- **Location** — South center at the prize station.
- **Materials** — Warm timber front with brass rail.
- **Furniture and equipment** — Counter with small trophies and a clear worktop.
- **Activity** — Attendant checks the score display.
- **Lighting** — Warm pendant above counter.
- **Circulation** — Keep the exit route open.

### Education Hall

#### School west

- **Location** — Northwest at Hind Zinc.
- **Materials** — Warm plaster with timber frame.
- **Furniture and equipment** — Framed school panel and small caption rail.
- **Activity** — Guide explains the Class 10 milestone.
- **Lighting** — Focused wall light.
- **Circulation** — Leave room for a standing group.

#### School center

- **Location** — North center at Shiv Jyoti.
- **Materials** — Muted cream with green board inset.
- **Furniture and equipment** — School panel with concise Class 12 caption.
- **Activity** — Student reads the timeline.
- **Lighting** — Even board lighting.
- **Circulation** — Keep the captions separated.

#### College east

- **Location** — Northeast at LNMIIT.
- **Materials** — Pale stone with bronze trim.
- **Furniture and equipment** — Degree display and restrained college plaque.
- **Activity** — Visitor checks the B.Tech details.
- **Lighting** — Soft spotlight.
- **Circulation** — Leave the lift approach clear.

#### Arrival

- **Location** — South center near the exit.
- **Materials** — Oak threshold and dark skirting.
- **Furniture and equipment** — Simple directory with library direction.
- **Activity** — Guide points toward the lift.
- **Lighting** — Warm wall sconce.
- **Circulation** — Keep the doorway clear.

### Library F2

#### Shelves

- **Location** — North and west perimeter.
- **Materials** — Walnut shelves against quiet plaster.
- **Furniture and equipment** — Three shelf levels with grouped books and end panels.
- **Activity** — Reader selects a volume.
- **Lighting** — Shielded shelf lights.
- **Circulation** — Keep shelf access clear.

#### Reading table west

- **Location** — West center at the first table.
- **Materials** — Neutral wool floor inset.
- **Furniture and equipment** — 1.4 m oak table and upholstered chair.
- **Activity** — Reader turns a page.
- **Lighting** — Small shaded task lamp.
- **Circulation** — Leave space behind the chair.

#### Study table

- **Location** — Center at the notes table.
- **Materials** — Warm oak with acoustic ceiling treatment.
- **Furniture and equipment** — Open notebook, pen and a slim reference book.
- **Activity** — Student takes notes.
- **Lighting** — Warm focused task light.
- **Circulation** — Keep the cross aisle open.

#### Research table

- **Location** — East center near the lift.
- **Materials** — Quiet gray panel with oak edge.
- **Furniture and equipment** — Laptop and open reference volume.
- **Activity** — Researcher compares notes and screen.
- **Lighting** — Neutral desk light.
- **Circulation** — Leave lift access unobstructed.

### Hobbies Lounge

#### Music

- **Location** — Northwest at the turntable.
- **Materials** — Deep plum wall with walnut slats.
- **Furniture and equipment** — Turntable, sleeve rack and compact speakers.
- **Activity** — Listener checks a record sleeve.
- **Lighting** — Warm focused lamp.
- **Circulation** — Keep the platter reachable.

#### Chai

- **Location** — North center at the bar.
- **Materials** — Warm clay plaster and washable tile.
- **Furniture and equipment** — Steel kettle, cups and shallow serving tray.
- **Activity** — Host pours masala chai.
- **Lighting** — Amber pendant.
- **Circulation** — Leave a pickup space.

#### Cricket

- **Location** — Northeast at the cricket station.
- **Materials** — Muted green wall with wood rail.
- **Furniture and equipment** — Bat, ball and compact display shelf.
- **Activity** — Fan examines the equipment.
- **Lighting** — Narrow display light.
- **Circulation** — Keep bats secured off the aisle.

#### Travel

- **Location** — Southwest at the mountain display.
- **Materials** — Cool blue plaster with oak frame.
- **Furniture and equipment** — Framed mountain photograph and caption.
- **Activity** — Visitor studies the landscape.
- **Lighting** — Soft wall wash.
- **Circulation** — Leave the exit visible.

#### Gaming

- **Location** — South center at the console.
- **Materials** — Dark blue acoustic panels.
- **Furniture and equipment** — Console, controller and screen on a low media unit.
- **Activity** — Player tests a game.
- **Lighting** — Indirect screen lighting.
- **Circulation** — Keep cable paths behind the unit.

#### Cinema

- **Location** — Southeast at the film display.
- **Materials** — Muted plum wall and dark curtain.
- **Furniture and equipment** — Wide screen with small caption panel.
- **Activity** — Two visitors discuss a scene.
- **Lighting** — Low ambient wall light.
- **Circulation** — Keep the aisle clear.

### Contact Cafe

#### Entrance

- **Location** — South center from the exit threshold.
- **Materials** — Durable stone entry strip meeting warm oak.
- **Furniture and equipment** — Small menu stand against the wall.
- **Activity** — Server directs arriving guests to the counter.
- **Lighting** — Daylight from the west windows.
- **Circulation** — Keep a clear central route.

#### Back bar

- **Location** — Northwest behind the counter.
- **Materials** — Washable sage tile and walnut shelf.
- **Furniture and equipment** — Two group espresso machine, grinder, milk pitcher and drip tray.
- **Activity** — Barista grinds beans and steams milk.
- **Lighting** — Bright shielded task light.
- **Circulation** — Keep a clear service aisle.

#### Order counter

- **Location** — North center at tile 13,6.
- **Materials** — Oak slat front and pale stone worktop.
- **Furniture and equipment** — Payment tablet, pastry case, clean cups and pickup tray.
- **Activity** — Barista takes orders while server collects drinks.
- **Lighting** — Three warm pendant shades.
- **Circulation** — Separate queue and pickup positions.

#### Window work table

- **Location** — West at tile 5,10.
- **Materials** — Glazed west wall and oak floor.
- **Furniture and equipment** — 1 m round table, laptop, charger and ceramic cup.
- **Activity** — Developer types with headphones on.
- **Lighting** — Daylight falls from the side.
- **Circulation** — Keep the chair outside the aisle.

#### Creative table

- **Location** — West center at tile 9,10.
- **Materials** — Quiet plaster beside the window.
- **Furniture and equipment** — 1 m table, sketchbook, pencil and swatches.
- **Activity** — Designer draws a layout and checks colors.
- **Lighting** — Small shaded task lamp.
- **Circulation** — Leave room for the server to pass.

#### Conversation table

- **Location** — East center at tile 17,10.
- **Materials** — Low upholstered divider and oak floor.
- **Furniture and equipment** — Round table with two cups and a shared plate.
- **Activity** — Two guests converse and gesture naturally.
- **Lighting** — Warm pendant above the table.
- **Circulation** — Keep both chair backs clear.

#### Reading table

- **Location** — East at tile 21,10.
- **Materials** — Quiet wall panel and muted floor finish.
- **Furniture and equipment** — Compact round table, book and tea cup.
- **Activity** — Reader turns a page between sips.
- **Lighting** — Soft wall light.
- **Circulation** — Preserve access from the main aisle.

### City exteriors

#### Work HQ facade

- **Location** — At the office entrance and along the street frontage.
- **Materials** — Cool blue curtain wall with slim aluminum mullions.
- **Furniture and equipment** — Recessed glazed lobby doors, stone plinth and sun fins.
- **Activity** — Office staff approach the entrance.
- **Lighting** — Warm lobby light beneath the canopy.
- **Circulation** — Keep the pavement clear.

#### Skills Lab facade

- **Location** — At the lab entrance facing the main street.
- **Materials** — Graphite metal and muted teal glazing.
- **Furniture and equipment** — Vertical fins and continuous floor bands.
- **Activity** — Visitors look toward the directory.
- **Lighting** — Neutral light behind the glazing.
- **Circulation** — Leave the entry landing open.

#### Projects Studio facade

- **Location** — Along the gallery frontage.
- **Materials** — Pale concrete with bronze reveal joints.
- **Furniture and equipment** — Deep display windows and a recessed door.
- **Activity** — Visitors pause at the exhibits.
- **Lighting** — Warm gallery wall wash.
- **Circulation** — Keep the viewing strip clear.

#### Arcade facade

- **Location** — At the arcade street door.
- **Materials** — Dark indigo cladding with restrained plum trim.
- **Furniture and equipment** — Glazed entry with inset marquee.
- **Activity** — Players approach in pairs.
- **Lighting** — Warm marquee with small cyan accents.
- **Circulation** — Avoid glare on the pavement.

#### Education facade

- **Location** — At the campus entrance.
- **Materials** — Warm masonry piers and cream lintels.
- **Furniture and equipment** — Deep window reveals and broad entrance surround.
- **Activity** — Students arrive from the footpath.
- **Lighting** — Soft interior window light.
- **Circulation** — Keep the threshold accessible.

#### Hobbies facade

- **Location** — Along the lounge frontage.
- **Materials** — Weathered timber panels and muted brick.
- **Furniture and equipment** — Recessed windows with dark metal frames.
- **Activity** — Visitors pause by the entrance.
- **Lighting** — Amber light from the lounge.
- **Circulation** — Preserve the sidewalk width.

#### Contact Cafe facade

- **Location** — At the cafe door and west windows.
- **Materials** — Sage canvas canopy, cream plaster and walnut trim.
- **Furniture and equipment** — Scalloped awning, glazed doors and low window sill.
- **Activity** — Guests arrive while staff serve inside.
- **Lighting** — Warm pendant light visible through windows.
- **Circulation** — Leave the door swing and path clear.

#### Street surfaces

- **Location** — Across road and sidewalk tiles.
- **Materials** — Charcoal asphalt and lightly varied stone paving.
- **Furniture and equipment** — Painted lane lines, curb edges and drainage covers.
- **Activity** — Traffic follows the existing lanes.
- **Lighting** — Diffuse daylight and soft contact shadows.
- **Circulation** — Keep crossings continuous.

#### Crossings

- **Location** — At marked intersections.
- **Materials** — Worn white markings on dark asphalt.
- **Furniture and equipment** — Parallel crossing bars and lowered curb edges.
- **Activity** — Pedestrians cross along the marked route.
- **Lighting** — Even illumination.
- **Circulation** — Keep sightlines open.

#### Central Park paths

- **Location** — Along the existing outer footpaths.
- **Materials** — Warm aggregate with stone edging.
- **Furniture and equipment** — Benches and bins beside the path.
- **Activity** — Dog walker stays on the outer footpath.
- **Lighting** — Soft shade from nearby trees.
- **Circulation** — Keep the center lawn open.

#### Central Park planting

- **Location** — Within planted beds and lawn edges.
- **Materials** — Varied green foliage with dark soil beneath.
- **Furniture and equipment** — Irregular tree crowns, shrubs and small flower groups.
- **Activity** — Park visitors use the open lawn.
- **Lighting** — Sunlit leaf edges and soft shadows.
- **Circulation** — Keep branches off walking routes.

#### Fountain

- **Location** — At the existing central basin.
- **Materials** — Pale weathered stone and blue green water.
- **Furniture and equipment** — Raised rim, central bowl and fine water arcs.
- **Activity** — Visitors watch from the path.
- **Lighting** — Subtle reflected daylight.
- **Circulation** — Leave space around the rim.

#### Street trees

- **Location** — Along designated planted edges.
- **Materials** — Textured bark and irregular leaf clusters.
- **Furniture and equipment** — Root collars and small soil beds.
- **Activity** — Pedestrians pass beneath the canopy.
- **Lighting** — Dappled shade.
- **Circulation** — Avoid obscuring crossings.

#### Park benches

- **Location** — Beside paths at existing bench tiles.
- **Materials** — Oiled timber slats and dark cast metal.
- **Furniture and equipment** — Separate seat slats, back rails and armrests.
- **Activity** — Visitors rest facing the park.
- **Lighting** — Soft canopy shade.
- **Circulation** — Keep the path width clear.

#### Street lighting

- **Location** — At designated lamp tiles.
- **Materials** — Dark painted metal and warm diffusers.
- **Furniture and equipment** — Base collar, tapered post and shielded lamp head.
- **Activity** — Pedestrians pass around the base.
- **Lighting** — Warm pools after dark.
- **Circulation** — Keep the post outside the curb.

#### Moving sedan

- **Location** — Along the existing traffic route.
- **Materials** — Muted metallic paint and dark blue glass.
- **Furniture and equipment** — Sloped windshield, alloy wheels and paired lamps.
- **Activity** — Driver follows the lane direction.
- **Lighting** — Soft body highlights.
- **Circulation** — Keep the collision footprint unchanged.

#### Taxi

- **Location** — On the existing traffic route.
- **Materials** — Warm ochre paint with dark window trim.
- **Furniture and equipment** — Roof marker, mirrors and front grille.
- **Activity** — Taxi travels with traffic.
- **Lighting** — Warm headlamp lenses.
- **Circulation** — Keep the vehicle within its lane.

#### Parked vehicle

- **Location** — At designated parking tiles.
- **Materials** — Muted blue or graphite paint.
- **Furniture and equipment** — Inset glazing, tires, hubs and door handles.
- **Activity** — Vehicle remains stationary.
- **Lighting** — Soft ground contact shadow.
- **Circulation** — Keep pedestrian approaches clear.

