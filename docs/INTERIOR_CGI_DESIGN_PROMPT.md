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

