# How I built my own Voron Trident 300 with ChatGPT

*Adam Robinson, Robinson PrintWorks · December 2026*

![My self-sourced navy and teal Voron Trident 300 on the workshop bench](../../images/workshop/trident-2026-11-22-front.webp)

In June 2026, I decided to build my own 3D printer. I already had experience with commercially built printers, but this was my first custom machine. I wanted to understand how everything worked, have the freedom to make changes, and see whether I could save money by sourcing the components myself.

I approached the project the same way I approach software engineering. I broke the problem into smaller pieces, researched the requirements, tracked decisions, and tested my work. ChatGPT became part of that process, helping me organize the build, learn unfamiliar skills, and investigate problems as they came up.

One of the most valuable things ChatGPT gave me was the courage to try something I had never done before. I could ask about an unfamiliar tool or process, learn the terminology, and work through my questions as I encountered them. That gave me the confidence to troubleshoot more bravely and take on parts of the build I would have found intimidating at the start.

Six months later, my printer is a working Voron Trident 300. Getting there involved a lot of research, some new tools, repeated assembly work, failed prints, and one particularly memorable electrical incident.

## Choosing the printer and sourcing the parts

I initially considered a Voron 2.4. After spending time with GPT comparing the options, I settled on the [Voron Trident](https://vorondesign.com/voron_trident) with a 300 mm build size. I wanted a substantial CoreXY printer without taking on more complexity than I could manage around work and family commitments.

The Voron Trident is the printer model. I use “Trident 300” as shorthand for its 300 × 300 mm bed size (X and Y). The [standard Trident configurations](https://docs.vorondesign.com/hardware.html) offer 250 × 250, 300 × 300, or 350 × 350 mm beds, all with a nominal Z height of 250 mm.

Voron is an open-source printer platform, which gave me the opportunity to source components and assemble the machine in stages. I bought an LDO frame kit from West3D and sourced the rest of the build from a combination of specialist suppliers, Amazon, and parts I already owned. I was able to reuse my Raspberry Pi 3B as the computer running the printer.

One of my first uses for GPT was building a spreadsheet from Voron’s official bill of materials (BOM). I used it to track quantities, which parts I already had, what I ordered, what arrived, and what each component cost. As I worked through the manual, the spreadsheet also helped me organize hundreds of fasteners and other small parts into labeled drawers.

![Excerpt from my AI-generated purchasing tracker showing parts, quantities, purchase status, suppliers and actual costs](../../images/workshop/trident-2026-08-16-purchasing-tracker.webp)

*August 16. A selected view of the purchasing spreadsheet I generated with ChatGPT.*

I went into this hoping to save money. By August 16, my tracker recorded **$1,773.63** in parts, tools, and build supplies. That was a snapshot partway through the project, and the later replacement hardware and upgrades added to the cost. Buying everything individually also meant paying for extra hardware, shipping, and some parts I bought incorrectly. The tools and spare components are now useful for other projects too.

![The assembled black aluminum frame on a workbench with 1-2-3 blocks, tools, and fasteners](../../images/workshop/trident-2026-07-24-bare-frame.webp)

*July 24. The assembled frame and mechanical assembly tools.*

![The open frame with motors, lead screws, and rails installed](../../images/workshop/trident-2026-07-31-early-assembly.webp)

*July 31. Early motion hardware installation.*

![The printer controller, Raspberry Pi, power supplies, and relay mounted in the electronics bay](../../images/workshop/trident-2026-08-22-electronics-layout.webp)

*August 22. Laying out the electronics before wiring.*

![Close-up of the Trident electronics bay with its early wiring and power distribution components](../../images/workshop/trident-2026-08-23-electronics-wiring.webp)

*August 23. Wiring in progress.*

![The unfinished Trident frame with the bed, gantry, exposed wiring and printed components on the workbench](../../images/workshop/trident-2026-08-27-frame-assembly.webp)

*August 27. The frame and motion system are taking shape.*

## Learning mechanical engineering in the workshop

A lot of my engineering background is in software. Building a printer gave me a chance to learn how mechanical systems behave in the real world.

I learned how to square an aluminum extrusion frame, align linear rails, tension belts, and check whether the gantry could move freely. I also learned what 1-2-3 blocks are. These precision-machined blocks measure one by two by three inches and give you reliable reference surfaces for positioning and alignment.

One of the new concepts was gantry racking. On a CoreXY printer, the crossbar can sit out of square with the frame. I learned to check that alignment and adjust the mechanical assembly. The printer’s precision depends on getting the physical geometry right before any software calibration takes place.

I printed the Trident’s parts in **[iSANMATE Navy Blue ASA](https://www.amazon.com/dp/B0FQJ6KZVX)** as the primary color, with **[Ambrosia Quadra Teal ASA](https://ambrosiafilament.com/products/ambrosia-asa-filament-of-the-gods-1kg-bambu-ams-friendly-cardboard-spools-premium-3d-printing-filament-house-asa?variant=49038212202810)** for the accents. I also printed a bunch of parts ahead of time. That seemed like a good way to prepare while I waited for hardware orders. Unfortunately, I had overlooked Voron’s printing specifications, so I had to print those parts again.

For structural parts, Voron recommends a 0.2 mm layer height, 40% infill, four walls, and five solid layers at the top and bottom. ABS and ASA are suitable for the heat and loads inside the machine. I learned to check these requirements before I committed hours of printer time. [Voron print specifications](https://docs.vorondesign.com/sourcing.html) · [Material guide](https://docs.vorondesign.com/materials.html)

![The Trident’s linear-motion hardware, moving bed and partially assembled enclosure](../../images/workshop/trident-2026-09-15-motion-assembly.webp)

*September 15. Mechanical assembly and wiring were progressing in parallel.*

## The vendors and community behind my build

One of the things I really appreciated about self-sourcing was how friendly and helpful the vendors were throughout the build. Whenever I had an issue with an order, it was corrected right away. Their support made a complicated first build much more approachable.

The [Voron Discord community](https://discord.gg/voron) was another incredibly helpful resource. It’s a very active group of builders, and I could learn from others, ask questions, and get help as the build progressed.

- [West3D](https://west3d.com/) — LDO frame kit, motion hardware and enclosure panels
- [KB-3D](https://kb-3d.com/store/) — build plate, bed heater, stepper motors and power supplies
- [DFH](https://dfh.fm/) — controller, stepper drivers, fans and other electronics
- [Fabreeko](https://www.fabreeko.com/) — linear rails for the gantry and Z-axis motion
- [MatterHackers](https://www.matterhackers.com/) — E3D V6 hotend kit
- [DigiKey](https://www.digikey.com/en/) — filtered power inlet and electrical components
- [Adafruit](https://www.adafruit.com/) — NeoPixel RGBW LEDs for the toolhead
- [Cartographer3D](https://cartographer3d.com/) — Cartographer V4.2 bed probe for the December rebuild
- [Amazon](https://www.amazon.com/) — fasteners, wiring, connectors and assorted supplies

## The tools I added to my workshop

Building the printer introduced me to tools I had never needed for my software work. These are some of the tools I bought or already owned for the build.

| Tool | What it helped me do |
| --- | --- |
| Bondhus metric ball-end hex driver set | Assemble the frame, printed components, and fasteners in tight spots |
| Digital calipers, machinist square, and 1-2-3 blocks | Check dimensions, alignment, and squareness |
| Mintion 90 W soldering iron and heat-set insert tips | Install threaded brass inserts and work on small electrical connections |
| Stealth Press heat-set insert press | Position the soldering iron over printed parts for controlled insert installation |
| ENGINEER PA-09 precision crimping pliers | Make the small connections used in a printer’s wiring harness |
| Ferrule crimper and ferrule assortment | Prepare stranded wire ends for compatible electrical terminals |
| Multimeter | Check continuity and investigate electrical connections |
| Labeled Akro-Mils and Craftsman organizers | Keep fasteners, connectors, and electrical supplies sorted between build sessions |

I had to learn to use a multimeter, solder wires, and crimp connector pins. I even learned what a ferrule is. It’s a small metal sleeve crimped around the end of stranded wire, giving the strands a consolidated end for a compatible terminal.

One of my earlier electrical projects was soldering wires to the Z-axis endstop switch. I learned what it meant to tin a wire, practiced soldering the small contacts, and then used the multimeter to check continuity. The switch test gave me a tangible way to confirm my work.

GPT helped me understand what these tools were for, compare the available options, and work through questions as they came up. One example was figuring out which soldering-iron mount to print for the Stealth Press I was making. I still had to measure the hardware, practice the technique, and inspect the results myself.

![The Trident with its toolhead installed and loose wiring and cable-management components visible inside the enclosure](../../images/workshop/trident-2026-09-21-wiring.webp)

*September 21. Learning how to build a wiring harness meant learning a whole new set of skills.*

## Mistakes I made with cables and wiring

One of the lessons I learned about self-sourcing was that a part can match a description and still be the wrong choice for the application.

I ordered a cable drag chain with closed links. That made it difficult to feed an intact wiring harness through the chain, especially when I wanted to upgrade the toolhead later.

I had also bought silicone-insulated wire and wired the entire chain with it. I learned that the more expensive PTFE-insulated wire is thinner and moves more freely inside the chain. Voron’s [sourcing FAQ](https://docs.vorondesign.com/sourcing_faq.html#ptfe-or-silicone-wire) covers the difference. It was a detail I wish I had understood before buying so much wire.

The buying mistake created additional work during assembly and upgrades. I eventually changed the toolhead cable routing to an umbilical, which gave me a different approach to managing the moving wires.

![The Trident with clear front enclosure panels installed and its teal toolhead visible](../../images/workshop/trident-2026-09-30-enclosure.webp)

*September 30. The assembled printer and its enclosure.*

By October, the Trident was printing, and I had a new challenge in front of me. I needed to tune the machine and make it reliable across different jobs.

![The Trident running with a red printed part on its build plate](../../images/workshop/trident-2026-10-20-printing.webp)

*October 20. An operating printer was only the beginning of the testing and tuning.*

## The moment I destroyed my first Cartographer probe

On October 31, I was working on an upgrade involving a FYSETC toolhead board and my first Cartographer probe. The Cartographer measures the distance to the build plate for positioning and bed mapping. I saw an open connection point and thought I was being clever by using it to power the low-voltage FYSETC board. I accidentally connected it to AC mains. When I turned the printer on, I saw a large spark from the board.

![Discoloration on the FYSETC toolhead board after the electrical incident](../../images/workshop/trident-2026-10-31-damaged-toolboard.webp)

*The damaged toolhead board after the October 31 incident.*

I had fried the FYSETC board. My first Cartographer also stopped being recognized by the computers I tested it with, and I considered the probe destroyed. That one wiring mistake cost me two pieces of hardware and sent me back into troubleshooting and rebuilding the toolhead.

I had made an assumption about the connection without checking it. The incident taught me to put much more emphasis on physically checking the hardware and verifying the power connections before turning the printer on.

I had to return to a working configuration with an Omron probe, replace the failed toolhead board with a BTT SB2209 USB board, and rebuild parts of the toolhead configuration. In December, I installed another Cartographer, this time alongside a new Chariot X-carriage.

## How GPT and my engineering experience worked together

The more the build progressed, the more I treated it as a project with an ongoing engineering record. In the beginning, GPT helped me understand the manual and work out a shopping list. Once the printer was running, I used it to review Klipper configuration, investigate firmware problems, interpret log files, compare test results, and keep track of the steps we’d taken.

That approach became especially useful when the printer began having layer shifts, inconsistent first layers, USB communication interruptions, and unexpected reboots. I could supply a print photograph, hardware observation, or log, and use ChatGPT to help narrow down what to investigate next. Over time, I became more confident working through problems that would previously have stopped me in my tracks.

Some failures had straightforward fixes, such as correcting swapped X and Y endstop signals. Others took more investigation. I also found that cable routing and insufficient slack could interrupt toolhead communication at certain positions.

The Raspberry Pi was another frustrating problem. I had crowded wiring in the printer’s electronics compartment, and the Pi would unexpectedly lose power or reboot during a print. My original power arrangement used a spliced micro-USB cable. It could be running normally for hours before suddenly interrupting a job.

I used GPT to help work through an isolation plan, reviewing the logs and investigating the power feed and storage. Eventually I changed the Pi’s power connection and installed a fresh microSD card. In December, I completed an eight-and-a-half-hour print and recorded over 45 hours of continuous uptime without a reset. That gave me much more confidence in the setup.

I kept notes, backed up working configurations, and compared one change at a time whenever I could. GPT helped with the documentation and analysis, and my engineering experience helped me decide what evidence I needed before accepting a conclusion. The machine itself, the physical measurements, and the test prints were the final checks.

## Getting my printer into the Voron Database

One of the most satisfying moments of the build was seeing my printer listed in the [Voron Database (entry #985)](https://www.vorondb.com/printer/985). I had spent months planning, sourcing, printing, assembling, and troubleshooting a design that people around the world had built and shared.

Having my own Trident represented in that community meant a lot to me. I could look at that black frame with its navy and teal parts and know how much work had gone into making it mine. The photos I took for the database were a chance to step back and appreciate how far the project had come.

![A white Voron calibration cube on the textured Trident build plate](../../images/workshop/trident-2026-11-21-calibration-cube.webp)

*November 21. One of my motion and print speed calibration tests.*

![The assembled navy and teal Trident running in my workshop, with an object on its build plate](../../images/workshop/trident-2026-11-23-workshop.webp)

*November 23. The Trident at home in the Robinson PrintWorks workshop.*

## What I’ve printed on the Trident

As the printer became more reliable, I started using more demanding models to refine surface finish, support removal, and print speed. Here are a few of the actual prints from those tests.

![Blue Bloodborne Hunter figure after support removal](../../images/workshop/trident-2026-12-16-hunter.webp)

*December 16. Bloodborne Hunter, printed at 0.16 mm layers in SUNLU PLA+.*

![Blue Arale figure component showing the layer lines](../../images/workshop/trident-2026-12-16-arale-tall-print.webp)

*December 16. Arale figure component, 122.8 mm tall with no XY layer shift.*

![Wolf archer miniature on the Trident build plate with tree supports attached](../../images/workshop/trident-2026-12-17-tabletop-archer.webp)

*December 17. Wolf archer miniature before removing the tree supports.*

![Matte blue parts organizer bin section on the Trident build plate](../../images/workshop/trident-2026-12-06-matte-bin.webp)

*December 6. A 20 mm test section of a parts organizer bin in matte PLA.*

### Wolf archer – before and after flow ratio tuning

I printed the same wolf archer in Elegoo PLA+ before and after tuning the filament flow ratio. For the second print, I also used finer layers, slower wall speeds, a lower bed temperature, and a smaller support gap. Both photographs show the prints after I removed the supports.

![Gray wolf archer after support removal, before flow ratio tuning](../../images/workshop/trident-2026-12-17-wolf-archer-before-tuning.webp)

*December 17. Before flow ratio tuning, at 0.96 flow and 0.16 mm layers.*

![Gray wolf archer after support removal and flow ratio tuning](../../images/workshop/trident-2026-12-18-wolf-archer-after-tuning.webp)

*December 18. After flow ratio tuning, at 0.91 flow and 0.10 mm layers.*

## Where I am in the roadmap

![The exposed toolhead carriage during the December rebuild, with its blue printed bracket and wiring](../../images/workshop/trident-2026-12-12-toolhead-rebuild.webp)

*December 12. Rebuilding the toolhead for the replacement Cartographer.*

As of December 17, 2026, I completed the first five routine PLA trial prints in my commissioning plan. Getting here required measuring and equalizing belt tension, tuning motion compensation, refining the startup sequence, calibrating the replacement Cartographer, and testing heat control and filament settings.

I also compared the Trident against my Bambu Lab P1S using the same complex figure. The tuned Trident cut its own previous print time by 55 minutes, and I completed a separate 122.8 mm tall print with no horizontal layer shift. There is still room to improve cooling, supports, overhangs, and material-specific profiles. I now have a solid baseline for that work.

As I learned more about the printer, I also started to understand which upgrades I actually wanted. The camera, cable routing, bed probe, and display grew out of challenges I encountered while building and using the machine. I’m now using the results of my own prints to guide decisions about cooling, extrusion, and a potential multi-tool upgrade.

Here is where I’m taking the printer next.

| Milestone | Status |
| --- | --- |
| Self-source and assemble the Trident 300 | Completed |
| Install the enclosure, camera, and custom display | Completed |
| Recover from the electrical incident and install the replacement Cartographer | Completed |
| Motion and PLA commissioning, including five routine trial jobs | Completed December 17 |
| Fine-tune individual PLA filaments and print-quality profiles | In progress |
| Qualify PETG and complete chamber heating and filtration | Planned |
| Test the selected 0.4 mm Bondtech CHT nozzle | Planned |
| Explore the Voron DownDraft toolhead and an eventual Bondtech INDX multi-tool system | Future upgrades |

![Close-up of the navy and teal Stealthburner toolhead and its motion hardware](../../images/workshop/trident-2026-12-13-toolhead-detail.webp)

*December 13. Small details on the rebuilt toolhead.*

## What this means for Robinson PrintWorks

Building my own printer has given me a much deeper understanding of the equipment I use to make things. I can investigate how the machine moves, how it delivers material, and how a change in configuration affects the part coming off the build plate.

I also came away with a practical appreciation for the combination of mechanical work, electronics, and software that goes into 3D printing. Each system presents its own problems, and understanding how they interact makes me more capable of diagnosing a failed print and figuring out the next experiment.

The Trident is still an evolving project. There will be more upgrades, more tests, and probably a few more mistakes. That’s part of what makes it so rewarding for me.

If you’re interested in one-off parts, prototypes, or projects made here in Rhode Island, [tell me what you have in mind](https://robinsonprintworks.com/quote).
