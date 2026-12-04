/*
 * dictionary.js — Word list and validation for Word Reactor.
 *
 * Role: owns the game's vocabulary. Exposes WR.Dictionary with a Set of
 * accepted words (3-10 letters) plus helpers to test a candidate word.
 * The list was compiled for this game from common everyday English
 * vocabulary (single words are facts, not copyrightable text), with
 * regular inflected forms (plurals, -ed/-ing, comparatives) included,
 * and is embedded here so the game needs zero network requests.
 */
(function () {
  "use strict";
  window.WR = window.WR || {};
  var RAW =
  "abilities ability able ables about abouts above aboves abroad abroads absent absents absorb absorbs " +
  "abstract abstracts absurd absurds abuse abuses accent accents accept accepted accepting accepts " +
  "access accesses accident accidents accompany account accounts accuse accused accuses accusing " +
  "achieve achieved achieves achieving acid acids acquire acquired acquires acquiring across acrosses " +
  "act acted acting action actions active actives activities activity actor actors actress actresses " +
  "acts actual actuals acute acutes adapt adapts add added adding addition additions address addresses " +
  "adds adequate adequates adjust adjusted adjusting adjusts admire admired admires admiring admit " +
  "admited admiting admits adopt adopted adopting adopts advance advanced advances advancing advantage " +
  "advantages adventure adventures advertise advertises advice advise advised advises advising aerial " +
  "aerials affair affairs affect affected affecting affects afford afforded affording affords afraid " +
  "afraids after afternoon afternoons afters again agains against againsts age agencies agency agenda " +
  "agendas agent agents ages ago agos agree agreeed agreeing agreement agreements agrees ahead aheads " +
  "aid aids aim aimed aiming aims air airport airports airs aisle aisles alarm alarms album albums " +
  "alcohol alcohols alert alerts alike alikes alive alives all alley alleys allow allowed allowing " +
  "allows alls almost almosts alone alones aloud alouds alpha alphas alreadies already also alsos alter " +
  "alters always alwayses amateur amateurs amazing amazings ambition ambitions amount amounts amuse " +
  "amused amuses amusing analysis analysises ancient ancients and ands anger angers angle angles " +
  "angries angry anies animal animals announce announced announces announcing annual annuals another " +
  "anothers answer answered answering answers anticipate anxieties anxiety any apart aparts apologies " +
  "apology apparent apparents appeal appeals appear appeared appearing appears apple apples applied " +
  "applies apply applying appoint appointed appointing appoints approach approached approaches approve " +
  "approved approves approving april aprils arch arches are area areas ares argue argued argues arguing " +
  "arise arised arises arising arm armies arms army around arounds arrange arranged arranges arranging " +
  "arrest arrested arresting arrests arrive arrived arrives arriving arrow arrows art article articles " +
  "artificial artist artists arts ashamed ashameds aside asides ask asked asking asks asleep asleeps " +
  "aspect aspects assess assessed assesses assessing asset assets assist assisted assisting assists " +
  "associate associated associates assume assumed assumes assuming assure assured assures assuring " +
  "attach attached attaches attaching attack attacked attacking attacks attempt attempted attempting " +
  "attempts attend attended attending attends attention attentions attitude attitudes attract attracted " +
  "attracting attracts audience audiences author authors autumn autumns available availables average " +
  "averages avoid avoided avoiding avoids awake awakes award awards aware awares awful awfuls awkward " +
  "awkwards babies baby back background backs backward backwards badge badges bag bags bake baked bakes " +
  "baking balance balances ball balls ban banana bananas band bands baned baning bank banks bans bar " +
  "bare bares bargain bargains barn barns bars base based bases basic basics basing basket baskets bath " +
  "baths batteries battery battle battled battles battling bay bays beach beaches beam beamed beaming " +
  "beams bean beans bear beared bearing bears beat beated beaten beatens beating beats beauties beauty " +
  "became becames become becomes bed beds bee beef beefs been beens beer beers bees before befores " +
  "began begans begin begined begining begins behave behaved behaves behaving behind behinds belief " +
  "beliefs bell bells belong belonged belonging belongs below belows belt belts bench benches bend " +
  "bended bending bends benefit benefited benefiting benefits bent bents beside besides best bests bet " +
  "beted beting bets better betters between betweens beyond beyonds bid bided biding bids big bigger " +
  "biggest bigs bike bikes bill billion billions bills biologies biology bird birds birth birthday " +
  "birthdays births bit bite bited bites biting bits bitten bittens black blacks blade blades blame " +
  "blamed blames blaming blank blanks blast blasted blasting blasts blaze blazed blazes blazing bleed " +
  "bleeded bleeding bleeds blend blended blending blends bless blessed blesses blessing blew blews " +
  "blind blinded blinding blinds block blocked blocking blocks blood bloods bloom bloomed blooming " +
  "blooms blow blowed blowing blown blowns blows blue blues board boarded boarding boards boat boats " +
  "bodies body boil boiled boiling boils bold bolds bolt bolted bolting bolts bomb bombed bombing bombs " +
  "bond bonds bone bones book booked booking books boost boosted boosting boosts boot boots border " +
  "borders bore bores boring borings born borns borrow borrowed borrowing borrows boss bosses bother " +
  "bothered bothering bothers bottle bottles bottom bottoms bought boughts bounce bounced bounces " +
  "bouncing bound bounded bounding bounds bowl bowls box boxed boxes boxing boy boys brain brains " +
  "branch branched branches branching brave braver braves bravest bread breads break breaked breaking " +
  "breaks breath breathed breathing breaths breeze breezed breezes breezing brick bricks bridge bridged " +
  "bridges bridging brief briefs bright brighter brightest brights bring bringed bringing brings broad " +
  "broadcast broadcasts broads broke broken brokens brokes brother brothers brought broughts brow brows " +
  "brush brushed brushes brushing bubble bubbled bubbles bubbling bucket buckets budget budgeted " +
  "budgeting budgets bug bugs build builded building builds built builts bulk bulks bullet bullets " +
  "bunch bunches burden burdens buried buries burn burned burning burns burnt burnts burst bursted " +
  "bursting bursts bury burying bus buses bush bushes busies business businesses busy but buts butter " +
  "butters button buttons buy buyed buyer buyers buying buys cabin cabins cable cables cage cages cake " +
  "cakes calculate calculated calculates calendar calendars call called calling calls calm calmed " +
  "calmer calmest calming calms calves calveses came camera cameras cames camp campaign campaigns camps " +
  "campus campuses can canal canals cancel cancels cancer cancers candidate candidates candle candles " +
  "cans cap capable capables capital capitals caps captain captains capture captures car carbon carbons " +
  "card cards care career careers careful carefuls cares carpet carpets carried carries carry carrying " +
  "cars case cases cash cashes cast casted casting castle castles casts casual casuals cat catalog " +
  "catalogs catch catched catches catching cats cattle cattles caught caughts cause caused causes " +
  "causing cave caves cease ceased ceases ceasing celebrate celebrated celebrates cell cells cent " +
  "center centers central centrals cents centuries century ceremonies ceremony certain certains chain " +
  "chained chaining chains chair chairman chairmans chairs challenge challenged challenges champion " +
  "champions chance chances change changed changes changing channel channels chaos chapter chapters " +
  "character characters charge charged charges charging charities charity chart charted charting charts " +
  "chase chased chases chasing chat chats chatted chatting cheap cheaper cheapest cheaps check checked " +
  "checking checks cheese cheeses chemical chemicals chest chests chicken chickens chief chiefs child " +
  "children childrens childs choice choices choose choosed chooses choosing chose choses church " +
  "churches cigarette cigarettes circle circled circles circling cities citizen citizens city civil " +
  "civils claim claimed claiming claims class classes classic classics classroom classrooms clean " +
  "cleaned cleaner cleanest cleaning cleans clear cleared clearer clearest clearing clears clerk clerks " +
  "clever clevers click clicks client clients climate climates climb climbed climbing climbs clinic " +
  "clinics clock clocks close closed closes closing cloth clothes clotheses cloths cloud clouds club " +
  "clubs clue clues coach coaches coast coasts coat coats code codes coffee coffees coin coins cold " +
  "colder coldest colds collapse collapsed collapses collapsing colleague colleagues collect collected " +
  "collecting collects college colleges color colored coloring colors column columns combat combated " +
  "combating combats come comed comedies comedy comes comfort comforts comic comics coming command " +
  "commanded commanding commands comment commented commenting comments commercial committee committees " +
  "common commons companies company compare compared compares comparing compete competed competes " +
  "competing complain complained complains complete completes complex complexes component components " +
  "compose composed composes composing computer computers concept concepts concern concerns concert " +
  "concerts condition conditions conduct conducted conducting conducts conference confidence confirm " +
  "confirmed confirming confirms conflict conflicts connect connected connecting connects conscious " +
  "consider considered considers consist consisted consisting consists constant constants construct " +
  "constructs consult consulted consulting consults contact contacted contacting contacts contain " +
  "contained containing contains content contents contest contests context contexts continue continued " +
  "continues continuing contract contracts control controls convert converted converting converts cook " +
  "cooked cooking cooks cool cooled cooler coolest cooling cools cope coped copes copied copies coping " +
  "copy copying core cores corn corner corners corns correct corrected correcting corrects cost costs " +
  "cotton cottons couch couches could coulds council councils count counted counties counting counts " +
  "county couple couples course courses court courts cousin cousins cover coverage coverages covered " +
  "covering covers cow cows crack cracked cracking cracks craft crafts crash crashed crashes crashing " +
  "crazies crazy cream creams create created creates creating credit credited crediting credits creek " +
  "creeks crept crepts crew crews cried cries crime crimes crisis crisises critic critics crop crops " +
  "cross crossed crosses crossing crowd crowds crown crowns crucial crucials cry crying cultural " +
  "culturals culture cultures cup cups cure cures curiosity current currents curtain curtains curve " +
  "curves custom customs cut cute cuted cutes cuting cuts cycle cycled cycles cycling dad dads dailies " +
  "daily damage damages damp damps dance danced dances dancing danger dangers dare dared dares daring " +
  "dark darker darkest darkness darknesses darks date dates daughter daughters dawn dawns day days " +
  "deadline deadlines deal dealed dealing deals dealt dealts dear dearer dearest dears death deaths " +
  "debate debates debt debts decade decades decide decided decides deciding decision decisions declare " +
  "declared declares declaring decline declined declines declining decorate decorated decorates " +
  "decorating decrease decreased decreases decreasing deep deeper deepest deeps deer defeat defeated " +
  "defeating defeats defend defendant defendants defended defending defends define defined defines " +
  "defining degree degrees delay delayed delaying delays deliver delivered delivering delivers demand " +
  "demanded demanding demands democracy denied denies dense denses deny denying department depend " +
  "depended depending depends deposit deposited depositing deposits depth depths deputies deputy derive " +
  "derived derives deriving describe described describes describing desert deserted deserting deserts " +
  "design designed designing designs desk desks despite despites detail detailed detailing details " +
  "detect detected detecting detects determine determined determines develop developed developing " +
  "develops device devices diagram diagrams dial dials diamond diamonds diaries diary die died dies " +
  "diet diets differ differed differing differs difficult difficults dig diged diging digital digitals " +
  "digs dimension dimensions dining dinings dinner dinners direct directed directing direction " +
  "directions directs dirt dirtier dirties dirtiest dirts dirty disabled disableds disaster disasters " +
  "discipline discount discounts discover discovered discovers discuss discussed discusses discussing " +
  "disease diseases dish dishes dismiss dismissed dismisses dismissing display displayed displaying " +
  "displays distance distances distinct distincts divide divided divides dividing doctor doctors " +
  "document documented documents dog dogs doll dolls domain domains door doors dose doses double " +
  "doubles doubt doubts dough doughs down downs dozen dozens draft drafts drag dragged dragging drags " +
  "drain drained draining drains drama dramas drank dranks draw drawed drawing drawn drawns draws dream " +
  "dreamed dreaming dreams dreamt dreamts dress dressed dresses dressing drew drews dried drier dries " +
  "driest drift drifted drifting drifts drill drilled drilling drills drink drinked drinking drinks " +
  "drive drived driven drivens driver drivers drives driving drop dropped dropping drops drove droves " +
  "drum drummed drumming drums drunk drunks dry drying duck ducked ducking ducks due dues dug dugs dull " +
  "dulls dump dumped dumping dumps dust dusted dusting dusts dutch dutches duties duty dwell dwelled " +
  "dwelling dwells dwelt dwelts dying dynamic dynamics each eaches eager eagerer eagerest eagers eagle " +
  "eagles earlier earlies earliest early earn earned earning earns earth earths ease eases easier " +
  "easies easiest easilies easily east easts easy eat eated eating eats echo echoed echoes echoing " +
  "economic economics economies economy edge edges edit edited editing edits education educations " +
  "effort efforts egg eggs eight eights either eithers elbow elbows elder elders elect elected electing " +
  "electric electrics electronic elects element elements elephant elephants else elses email emails " +
  "emerge emerged emerges emerging emotion emotions emphasis emphasises employ employed employing " +
  "employs emptied emptier empties emptiest empty emptying enable enabled enables enabling encounter " +
  "encounters end ended ending ends enemies enemy energies energy enforce enforced enforces enforcing " +
  "engage engaged engages engaging engine engineer engineers engines english englishes enhance enhanced " +
  "enhances enhancing enjoy enjoyed enjoying enjoys enormous enormouses enough enoughs ensure ensured " +
  "ensures ensuring enter entered entering enterprise enters entire entires entrance entrances entries " +
  "entry episode episodes equal equals equation equations equipment error errors escape escaped escapes " +
  "escaping especially essay essays essential essentials establish estate estates estimate estimated " +
  "estimates estimating ethics ethicses even evening evenings evens event events everies every evidence " +
  "evil evils exact exacts exam example examples exams exceed exceeded exceeding exceeds excellent " +
  "excellents except excepts exchange exchanged exchanges exchanging excite excited excites exciting " +
  "excuse excused excuses excusing executive executives exercise exercised exercises exercising exhibit " +
  "exhibited exhibiting exhibits exist existed existing exists exit exited exiting exits expect " +
  "expected expecting expects expense expenses experience experiment expert experts explain explained " +
  "explaining explains explode exploded explodes exploding export exported exporting exports expose " +
  "exposed exposes exposing express expressed expresses expressing extend extended extending extends " +
  "extra extras extreme extremes eye eyes fabric fabrics face faced faces facing fact factor factories " +
  "factors factory facts fade faded fades fading fail failed failing fails fair fairs faith faiths fall " +
  "falled falling falls false falses familiar familiars families family famous famouses fan fancied " +
  "fancies fancy fancying faned faning fans fantastic fantastics far farer farest farm farmed farming " +
  "farms fars fashion fashioned fashioning fashions fast faster fastest fasts fat fate fates father " +
  "fathers fats fatter fattest fault faults favor favored favoring favors fear feared fearing fears " +
  "feather feathered feathering feathers februaries february federal federals fee feed feeded feeding " +
  "feeds feel feeled feeling feels fees feet feets fellow fellows felt felts fence fenced fences " +
  "fencing festival festivals few fews fiber fibers fiction fictions field fields fierce fierces " +
  "fifteen fifteens fifth fifths fight fighted fighting fights figure figured figures figuring file " +
  "filed files filing fill filled filling fills film filmed filming films final finals finance financed " +
  "finances financing find finded finding finds fine fined finer fines finest finger fingered fingering " +
  "fingers fining finish finished finishes finishing fire fired fires firing firm firms first firsts " +
  "fiscal fiscals fish fishes fishing fishings fit fited fiting fitness fitnesses fits fix fixed fixes " +
  "fixing flag flaged flaging flags flame flamed flames flaming flash flashed flashes flashing flat " +
  "flats flavor flavors flee fleeed fleeing flees fleet fleets flesh fleshes flew flews flied flies " +
  "flight flights float floated floating floats flood flooded flooding floods floor floors flow flowed " +
  "flowing flown flowns flows fluent fluents fluid fluids fly flying focus focused focuses focusing fog " +
  "foged foging fogs folk folks follow followed following follows food foods foot foots for force " +
  "forced forces forcing foreign foreigns forest forests forgave forgaves forget forgeted forgeting " +
  "forgets forgot forgots fork forked forking forks form formal formals format formated formating " +
  "formats formed former formers forming forms fors forth forths fortune fortunes forward forwarded " +
  "forwarding forwards found foundation founded founding founds frame framed frames framework " +
  "frameworks framing free freedom freedoms freeed freeing freer frees freest freeze freezed freezes " +
  "freezing frequent frequents fresh freshes friction frictions friend friends frog frogs from froms " +
  "front fronts frost frosts froze frozes fruit fruits fuel fuels full fuller fullest fulls fun " +
  "function functions fund funded funding funds funnies funny funs fur furniture furs further furthers " +
  "future futures gain gained gaining gains galaxies galaxy galleries gallery game games gap gaps " +
  "garage garages garden gardens gas gases gate gates gather gathered gathering gathers gave gaves gay " +
  "gays gear gears geese geeses gender genders gene general generals generate generated generates " +
  "generating generation genes gentle gentleman gentlemans gentler gentles gentlest geography gesture " +
  "gestures get geted geting gets ghost ghosts giant giants gift gifts girl girls give gived given " +
  "givens gives giving glad glads glance glanced glances glancing glare glared glares glaring glass " +
  "glasses global globals gloried glories glory glorying glove gloved gloves gloving glow glowed " +
  "glowing glows glue glued glues gluing goal goals goat goats god gods goes goeses gold golden goldens " +
  "golds golf golfs gone gones good goods got gots gotten gottens government grab grabbed grabbing " +
  "grabs grace graced graces gracing grade graded grades grading gradually grain grains grand grander " +
  "grandest grands grant granted granting grants grape grapes graph graphs grasp grasped grasping " +
  "grasps grass grasses grave graves gray grays great greats green greens greet greeted greeting greets " +
  "grew grews grid grided griding grids grief griefed griefing griefs grin grinned grinning grins grip " +
  "gripped gripping grips groceries grocery ground grounded grounding grounds group grouped grouping " +
  "groups grow growed growing grows growth growths guarantee guarantees guard guarded guarding guards " +
  "guess guessed guesses guessing guest guests guide guided guides guiding guilties guilty guitar " +
  "guitars gun guns guy guys habit habits had hads hair hairs half hall halls halves halveses hand " +
  "handed handing handle handled handles handling hands hang hanged hanging hangs happen happened " +
  "happening happens happier happies happiest happy hard harder hardest hardlies hardly hards harm " +
  "harmed harming harms harvest harvested harvesting harvests has hases hat hate hated hates hating " +
  "hats have haved haves having hazard hazarded hazarding hazards head headed heading heads health " +
  "healthies healths healthy hear heard heards heared hearing hears heart hearts heat heated heating " +
  "heats heaven heavens heavier heavies heaviest heavy heel heels height heights held helds helicopter " +
  "hell hello hellos hells helmet helmets help helped helpful helpfuls helping helps hen hens her here " +
  "heres hero heroes hers herself herselfs herses hesitate hesitated hesitates hesitating hey heys hid " +
  "hidden hiddens hids high higher highest highlight highlights highs highway highways hill hills him " +
  "hims hint hinted hinting hints hire hired hires hiring his hises histories history hit hited hiting " +
  "hits hockey hockeys hold holded holding holds hole holes holiday holidays holies hollow hollows holy " +
  "home homes honest honests honor honored honoring honors hook hooked hooking hooks hope hoped hopes " +
  "hoping horizon horizons horn horns horrible horribles horse horses hospital hospitals host hosted " +
  "hosting hosts hot hotel hotels hots hotter hottest hour hours house housed household households " +
  "houses housing however howevers hug huge huges hugged hugging hugs human humans humor humors hunt " +
  "hunted hunting hunts hurried hurries hurry hurrying hurt hurted hurting hurts husband husbands ice " +
  "iced ices icing icon icons idea ideas identified identifies identify identities identity idle idles " +
  "ignore ignored ignores ignoring ill illegal illegals ills illustrate image images imagine imagined " +
  "imagines imagining immediate immediates immigrant immigrants impact impacted impacting impacts " +
  "implement implements implied implies imply implying import important importants imported importing " +
  "imports impose imposed imposes imposing impress impressed impresses impressing improve improved " +
  "improves improving incentive incentives incident incidents include included includes including " +
  "income incomes increase increased increases increasing index indexed indexes indexing indicate " +
  "indicated indicates indicating industrial industries industry infant infants infection infections " +
  "inflation inflations influence influenced influences inform informed informing informs ingredient " +
  "initial initially initials injuries injury inner inners input inputed inputing inputs inquiries " +
  "inquiry insect insects inside insides insight insights insist insisted insisting insists inspire " +
  "inspired inspires inspiring install installed installing installs instance instances instead " +
  "insteads instrument insurance insurances intend intended intending intends intense intenses interest " +
  "interested interests internal internals internet internets interpret interprets interrupt interrupts " +
  "interview interviews into intos introduce introduced introduces invent invented inventing invents " +
  "invest invested investing invests invite invited invites inviting involve involved involves " +
  "involving iron ironed ironing irons island islands issue issued issues issuing item items its itself " +
  "itselfs itses jacket jackets januaries january japanese japaneses jazz jazzes jeans jeanses jet jets " +
  "jewel jewels job jobs join joined joining joins joint joints joke joked jokes joking journal " +
  "journals journey journeys joy joys judge judged judges judging juice juices julies july jump jumped " +
  "jumping jumps june junes junior juniors just justice justices justs keen keens keep keeped keeping " +
  "keeps kept kepts key keys kick kicked kicking kicks kid kids kill killed killing kills kind kinder " +
  "kindest kinds king kings kiss kissed kisses kissing kitchen kitchens knee knees knelt knelts knew " +
  "knews knife knives kniveses knock knocked knocking knocks know knowed knowing knowledge knows lab " +
  "label labeled labeling labels labor labored laboring labors labs lack lacked lacking lacks ladder " +
  "ladders ladies lady lake lakes lamp lamps land landed landing lands landscape landscapes lane lanes " +
  "language languages lap laps large largelies largely larges laser lasers last lasted lasting lasts " +
  "late later lates latest laugh laughed laughing laughs laundries laundry law lawn lawns laws lawsuit " +
  "lawsuits layer layers lazies lazy lead leaded leader leaders leading leads leaf league leagues lean " +
  "leaned leaning leans leant leants leapt leapts learn learned learning learns learnt learnts least " +
  "leasts leather leathers leave leaved leaves leaveses leaving lecture lectured lectures lecturing " +
  "left lefts leg legal legals legend legends legs lemon lemons lend lended lending lends length " +
  "lengths lens lenses lent lents less lesses lesson lessons let leted leting lets level leveled " +
  "leveling levels liberal liberals libraries library license licensed licenses licensing lie lied lies " +
  "life lifetime lifetimes lift lifted lifting lifts light lighter lightest lights like liked likelies " +
  "likely likes liking limit limited limiting limits line lined lines lining link linked linking links " +
  "lion lions liquid liquids list listed listen listened listening listens listing lists literally " +
  "literature little littles live lived lives liveses living load loaded loading loads loan loaned " +
  "loaning loans loaves loaveses local locals locate located locates locating lock locked locking locks " +
  "log loged logic logics loging logs lonelies lonely long longed longer longest longing longs look " +
  "looked looking looks loose looses lose losed loses losing loss losses lost losts lot lots loud louds " +
  "love loved lovelies lovely lover lovers loves loving low lower lowered lowering lowers lowest lows " +
  "luck lucks luggage luggages lunch lunches lung lungs lying machine machines mad mads magazine " +
  "magazines magic magics mail mailed mailing mails main mains maintain maintained maintains major " +
  "majors make maked makes making male males mall malls man manage managed manages managing mango " +
  "mangos manies manner manners mans many map maped maping maps margin margins marine marines mark " +
  "marked market marketed marketing markets marking marks marriage marriages married marrieds mask " +
  "masked masking masks mass massed masses massing master mastered mastering masters match matched " +
  "matches matching mate mated material materials mates math maths mating matter mattered mattering " +
  "matters may mayor mayors mays meal meals mean meaner meanest means meant meants meanwhile meanwhiles " +
  "measure measured measures measuring meat meats mechanism mechanisms media medias medical medicals " +
  "meet meeted meeting meets melon melons member members memories memory men mens mental mentals " +
  "mention mentioned mentioning mentions menu menus merchant merchants mere meres merit merited " +
  "meriting merits mess message messages messed messes messing met metal metals method methods mets " +
  "mice mices middle middles might mights mild milder mildest milds mile miles milk milked milking " +
  "milks mind minded minding minds mine mined mines minimum minimums mining minor minors minute minutes " +
  "miracle miracles mirror mirrors miss missed misses missing mission missions mistake mistaked " +
  "mistakes mistaking mix mixed mixes mixing mode moded model modeled modeling models moderate " +
  "moderated moderates moderating modern moderns modes modest modests moding mom moment moments moms " +
  "money moneys monitor monitored monitoring monitors monkey monkeys month months mood moods moon moons " +
  "moral morals more mores morning mornings mortgage mortgaged mortgages mortgaging most mostlies " +
  "mostly mosts mother mothers motion motions motor motors mount mounted mounting mounts mouse mouses " +
  "mouth mouths move moved moves movie movies moving much muches multiple multiples murder murdered " +
  "murdering murders muscle muscles museum museums music musical musicals must musts mutual mutuals " +
  "myself myselfs mysterious myth myths nail nailed nailing nails name named names naming narrow " +
  "narrowed narrower narrowest narrowing narrows nation nations native natives natural naturals nature " +
  "natures near nearbies nearby neared nearer nearest nearing nearlies nearly nears neat neats neck " +
  "necks need needed needing needs negative negatives neglect neglected neglecting neglects negotiate " +
  "negotiated negotiates neighbor neighbors neither neithers nerve nerved nerves nerving nervous " +
  "nervouses net neted neting nets network networks never nevers new news newspaper newspapers next " +
  "nexts nice nicer nices nicest night nights nine nines noble nobles nobodies nobody nod nodded " +
  "nodding nods noise noises none nones nor normal normals nors north norths nose noses notable " +
  "notables note noted notes nothing nothings notice noticed notices noticing noting notion notions " +
  "novel novels now nows nuclear nuclears number numbers nurse nursed nurses nursing nut nuts oak oaks " +
  "object objected objecting objects obligation observe observed observes observing obtain obtained " +
  "obtaining obtains obvious obviouses occasion occasioned occasions occupied occupies occupy occupying " +
  "occur occured occuring occurs ocean oceans october octobers odd odds off offense offenses offer " +
  "offered offering offers office officer officers offices offs often oftens oil oils old older oldest " +
  "olds olympic olympics once onces one ones onion onions onlies online onlines only onto ontos open " +
  "opened opening opens opera operas opinion opinions opponent opponents oppose opposed opposes " +
  "opposing option options orange oranges order ordered ordering orders ordinaries ordinary organ " +
  "organic organics organs origin origins other others otherwise otherwises ought oughts our ours " +
  "ourselves out outcome outcomes outer outers outfit outfited outfiting outfits outline outlined " +
  "outlines outlining output outputs outs outside outsides oven ovens over overall overalls overcame " +
  "overcames overs owe owed owes owing own owned owner owners owning owns oxen oxens oxygen oxygens " +
  "pace paced paces pacing pack package packaged packages packaging packed packing packs page paged " +
  "pages paging pain pained paining pains paint painted painting paints pair paired pairing pairs " +
  "palace palaces pale paled pales paling panel paneled paneling panels panic paniced panicing panics " +
  "paper papered papering papers parent parented parenting parents park parked parking parkings parks " +
  "part parted particular partied parties parting partlies partly partner partnered partnering partners " +
  "parts party partying pass passed passenger passengers passes passing passion passions past pasts " +
  "patch patched patches patching path paths patient patients pattern patterned patterning patterns " +
  "pause paused pauses pausing pay payed paying payment payments pays peace peaces peach peaches peak " +
  "peaked peaking peaks pear pears peer peered peering peers pen penalties penalty pencil penciled " +
  "penciling pencils pened pening pens people peopled peoples peopling pepper peppered peppering " +
  "peppers percent percents perfect perfected perfecting perfects perform performed performing performs " +
  "perhaps perhapses period periods permanent permanents permission permit permited permiting permits " +
  "person personal personals persons persuade persuaded persuades persuading pet peted peting pets " +
  "phase phased phases phasing phenomenon philosophy phone phoned phones phoning photo photograph " +
  "photos phrase phrased phrases phrasing physical physicals piano pianos pick picked picking picks " +
  "picture pictured pictures picturing piece pieced pieces piecing pig pigs pile piled piles piling " +
  "pilot piloted piloting pilots pin pink pinked pinking pinks pinned pinning pins pipe piped pipes " +
  "piping pitch pitched pitches pitching place placed places placing plain plained plainer plainest " +
  "plaining plains plan plane planed planes planet planets planing planned planning plans plant planted " +
  "planting plants plastic plasticed plasticing plastics plate plated plates platform platformed " +
  "platforms plating play played player players playing plays please pleased pleases pleasing pleasure " +
  "pleasured pleasures pleasuring plenties plenty plot ploted ploting plots plum plums plus pluses " +
  "pocket pocketed pocketing pockets poem poems poet poets point pointed pointing points police policed " +
  "polices policied policies policing policy policying political politicals poll polled polling polls " +
  "pollution pollutions pool pooled pooling pools poor poorer poorest poors pop poped poping pops " +
  "popular populars population port ported porting portion portioned portioning portions ports pose " +
  "posed poses posing position positioned positions positive positives possess possessed possesses " +
  "possessing post posted posting posts pot potato potatoes poted potential potentials poting pots " +
  "pound pounded pounding pounds pour poured pouring pours poverties poverty powder powdered powdering " +
  "powders power powered powering powers practical practicals praise praised praises praising pray " +
  "prayed praying prays precisely predict predicted predicting predicts prefer prefered prefering " +
  "prefers pregnancy premise premises present presented presenting presents president presidents press " +
  "pressed presses pressing pressure pressures pretend pretended pretending pretends prevent prevented " +
  "preventing prevents previously price priced prices pricing pride prided prides priding priest " +
  "priests primaries primarily primary prime primes principal principals print printed printing prints " +
  "prior priors prison prisoned prisoning prisons private privates prize prized prizes prizing " +
  "probablies probably problem problems procedure procedures proceed proceeded proceeding proceeds " +
  "process processed processes processing produce produced produces producing profession professor " +
  "professors profile profiled profiles profiling profit profited profiting profits program programed " +
  "programing programs progress progressed project projected projecting projects promise promised " +
  "promises promising prompt prompted prompting prompts proof proofed proofing proofs proper propers " +
  "properties property proposal proposals propose proposed proposes proposing prospect prospected " +
  "prospects protect protected protecting protects proud prouder proudest prouds prove proved proves " +
  "provide provided provides providing proving psychology public publics publish published publishes " +
  "publishing pull pulled pulling pulls pulse pulsed pulses pulsing pump pumped pumping pumps " +
  "punishment pupil pupils purchase purchased purchases purchasing pure pures purple purples purpose " +
  "purposed purposes purposing pursue pursued pursues pursuing push pushed pushes pushing put puted " +
  "puting puts puzzle puzzled puzzles puzzling qualified qualifies qualify qualifying qualities quality " +
  "quantities quantity quarter quartered quartering quarters queen queens question questioned questions " +
  "queue queued queues queuing quick quicks quiet quieted quieting quiets quit quite quited quites " +
  "quiting quits quiz quized quizes quizing quizzes quizzeses quote quotes rabbit rabbits race raced " +
  "races racing radio radios rail railed railing rails rain rained raining rains raise raised raises " +
  "raising ran rang range ranged ranges ranging rangs rank ranked ranking ranks rans rapid rapider " +
  "rapidest rapids rare rares rate rated rates rather rathers rating ratio ratios raw raws reach " +
  "reached reaches reaching react reacted reacting reactor reactors reacts read readed readied readier " +
  "readies readiest reading reads ready readying real realm realmed realming realms reals rear reared " +
  "rearing rears reason reasoned reasoning reasons rebel rebeled rebeling rebels recall recalled " +
  "recalling recalls receive received receives receiving recent recents recipe recipes recognize " +
  "recognized recognizes record recorded recording records recover recovered recovering recovers " +
  "recycle recycled recycles recycling red reds reduce reduced reduces reducing refer refered refering " +
  "refers reflect reflected reflecting reflects reform reformed reforming reforms refuse refused " +
  "refuses refusing regard regarded regarding regards region regions register registered registers " +
  "regular regulars regulate regulated regulates regulating reinforce reinforced reinforces reject " +
  "rejected rejecting rejects relate related relates relating relax relaxed relaxes relaxing release " +
  "released releases releasing relevant relevants relied relief reliefs relies rely relying remain " +
  "remained remaining remains remember remembered remembers remind reminded reminding reminds remote " +
  "remotes remove removed removes removing rent rented renting rents repair repaired repairing repairs " +
  "repeat repeated repeating repeats replace replaced replaces replacing replied replies reply replying " +
  "report reported reporting reports represent represents request requested requesting requests require " +
  "required requires requiring rescue rescued rescues rescuing research researched resemble resembled " +
  "resembles resembling resident residents resist resisted resisting resists resolution resort resorted " +
  "resorting resorts resource resources respect respected respecting respects respond responded " +
  "responding responds response responses rest restaurant rested resting restore restored restores " +
  "restoring restrict restricted restricts rests result resulted resulting results resume resumed " +
  "resumes resuming retail retails retain retained retaining retains retire retired retires retiring " +
  "return returned returning returns reveal revealed revealing reveals revenue revenued revenues " +
  "revenuing review reviewed reviewing reviews revolution reward rewarded rewarding rewards rice rices " +
  "rich richer riches richest rid ridden riddens ride rided rides riding rids right righted righting " +
  "rights ring ringed ringing rings riot rioted rioting riots rise rised rises rising risk risked " +
  "risking risks rival rivaled rivaling rivals river rivers road roads robot robots rock rocked rocking " +
  "rocks rode rodes role roled roles roling roll rolled rolling rolls roof roofed roofing roofs room " +
  "roomed rooming rooms root rooted rooting roots rope roped ropes roping rough roughed roughing roughs " +
  "round rounded rounding rounds route routed routes routing row rowed rowing rows rub rubbed rubbing " +
  "rubs rude ruder rudes rudest rule ruled rules ruling run runned running runs rural rurals rush " +
  "rushed rushes rushing sad sadder saddest sads safe safer safes safest said saids sail sails salad " +
  "salads salaries salary sale sales salt salts same sames sample samples sanction sanctions sand sands " +
  "sang sangs sank sanks sat sats sauce sauces save saves saving savings say says scale scales scan " +
  "scanned scanning scans scared scareds scenario scenarios scene scenes schedule schedules scheme " +
  "schemes scholar scholars school schools science sciences scope scopes score scores scratch scratches " +
  "screen screens script scripts sea search searches seas season seasons seat seats second seconds " +
  "secret secretary secrets section sections securities security seed seeds seek seeks seem seems seen " +
  "seens segment segments select selects self selfs sell sells send sends senior seniors sense senses " +
  "sensitive sensitives sent sents separate separates sequence sequences series serious seriouses serve " +
  "serves service services session sessions set sets setting settings settle settles seven sevens " +
  "several severals severe severer severes severest sex sexes shade shades shadow shadows shake shaken " +
  "shakens shakes shall shalls shame shames shape shapes share shares sharp sharps she sheep sheet " +
  "sheets shelf shell shells shelter shelters shelves shelveses shes shies shift shifts shine shines " +
  "ship ships shirt shirts shock shocks shoe shoes shook shooks shoot shoots shop shopped shopping " +
  "shops shore shores short shorter shortest shorts shot shots should shoulder shoulders shoulds shout " +
  "shouts show shower showers shows shut shuts shy sick sicks side sides sigh sighs sight sights sign " +
  "signal signals signs silent silents silk silks sillies silly silver silvers similar similars simple " +
  "simples since sinces sing single singles sings sink sinks sir sirs sister sisters sit site sites " +
  "sits situation situations six sixes size sizes ski skies skill skills skin skins skirt skirts skis " +
  "sky slave slaves sleep sleeps slept slepts slice slices slide slides slight slights slim slimmer " +
  "slimmest slims slip slipped slipping slips slope slopes slow slower slowest slows small smaller " +
  "smallest smalls smart smarter smartest smarts smell smells smelt smelts smile smiles smoke smokes " +
  "smooth smooths snake snakes snap snapped snapping snaps snow snows soap soaps soccer soccers social " +
  "socials societies society sock socks soft softer softest softs software softwares soil soils solar " +
  "solars sold soldier soldiers solds solid solids solution solutions solve solves some somes son song " +
  "songs sons soon soons sorries sorry sort sorts soul souls sound sounds soup soups source sources " +
  "south souths space spaces span spans spare spares speak speaks special specials species speech " +
  "speeches speed speeds spelt spelts spend spends spent spents sphere spheres spill spills spilt " +
  "spilts spin spins spirit spirits split splits spoilt spoilts spoke spokes spokesman spokesmans " +
  "sponsor sponsors spoon spoons sport sports spot spots spotted spotting sprang sprangs spread spreads " +
  "spring springs sprung sprungs spun spuns square squares squeeze squeezes stability stable stables " +
  "staff staffs stage stages stair stairs stand standard standards stands stank stanks star stare " +
  "stares starred starring stars start starts state statement statements states station stations status " +
  "statuses stay stays steadier steadies steadiest steady steak steaks steal steals steam steams steel " +
  "steels steer steers stem stems step stepped stepping steps stick sticks still stills stink stinks " +
  "stir stirred stirring stirs stock stocks stole stolen stolens stoles stomach stomaches stone stones " +
  "stood stoods stop stopped stopping stops store stores stories storm storms story straight straights " +
  "strange stranges strategic strategics strategies strategy stream streams street streets strength " +
  "strengths stress stresses stretch stretches strict stricts strike strikes string strings strip " +
  "strips stroke strokes strong stronger strongest strongs struck strucks structure structures stuck " +
  "stucks student students studies studio studios study stuff stuffs stung stungs style styles subject " +
  "subjects submit submits substance substances succeed succeeds such suches sudden suddens suffer " +
  "suffers sugar sugars suggestion suit suits summer summers sung sungs super supers supplies supply " +
  "support supports suppose supposes supreme supremes sure sures surface surfaces surgeries surgery " +
  "surprise surprises surround surrounds survey surveys survive survives suspect suspects sustain " +
  "sustains swam swams swear swears sweep sweeps sweet sweets swept swepts swim swimmed swimming swims " +
  "swing swings swung swungs symbol symbols sympathies sympathy symptom symptoms system systems table " +
  "tables tactic tactics tail tails take taken takens takes tale talent talents tales talk talks tall " +
  "taller tallest talls tank tanks tap tapped tapping taps target targets task tasks taste tastes " +
  "taught taughts tax taxes tea teach teaches team teams tear tears teas technical technicals " +
  "technology teen teens teeth teeths telephone telephones telescope telescopes tell tells temple " +
  "temples temporary ten tend tends tennis tennises tens tension tensions tent tents term terms " +
  "terrible terribles territory test tests text texts than thank thanks thans that thats the theater " +
  "theaters their theirs them theme themes thems then thens theories theory therapies therapy therefore " +
  "therefores thes thick thicker thickest thicks thief thieves thieveses thing things think thinks " +
  "third thirds this thises thorough thoroughs though thoughs thought thoughts thousand thousands " +
  "threat threats three threes threw threws throat throats through throughs throw thrown throwns throws " +
  "thus thuses ticket tickets tide tides tie ties tiger tigers tight tights tile tiles till tills time " +
  "times tin tinies tins tiny tip tips tire tires title titles tobacco tobaccos today todays toe toes " +
  "together togethers toilet toilets told tolds tomato tomatoes tomorrow tomorrows ton tone tones " +
  "tongue tongues tonight tonights tons too took tooks tool tools toos tooth tooths top topic topics " +
  "tops tore tores toss tosses total totals tough toughs tour tours toward towards town towns toy toys " +
  "track tracks trade trades tradition traditions traffic trail trails train trains transfer transfers " +
  "transform transforms translate translates transport transports travel travels tray trays treasure " +
  "treasures treat treaties treats treaty tree trees trend trends trial trials tribe tribes trick " +
  "tricks tries trigger triggers trip tripped tripping trips troop troops trouble troubles truck trucks " +
  "true trues trulies truly trunk trunks trust trusts truth truths try tube tubes tuesday tuesdays tune " +
  "tunes tunnel tunnels turkey turkeys turn turns twelve twelves twenties twenty twice twices twin " +
  "twins two twos type types typical typicals uglies ugly ultimate ultimates unable unables uncertain " +
  "uncertains uncle uncles under undergo undergos unders understand understood uniform uniforms union " +
  "unions unique uniques unit united uniteds units universe universes university unknown unknowns " +
  "unless unlesses unlike unlikelies unlikely unlikes until untils unusual unusuals upon upons upper " +
  "uppers urban urbans urge urges use used useds useful usefuls user users uses usual usuals utilities " +
  "utility vacation vacations valley valleys valuable valuables value values van vans varies varieties " +
  "variety various variouses vary vast vasts vegetable vegetables vehicle vehicles venture ventures " +
  "veries version versions versus versuses very vessel vessels victim victims victories victory video " +
  "videos view views village villages violate violates violence violences violent violents virtual " +
  "virtuals virus viruses visible visibles vision visions visit visits visual visuals vital vitals " +
  "vitamin vitamins voice voices volume volumes volunteer volunteers vote voter voters votes vulnerable " +
  "wage wages wait waits wake wakes walk walks wall walls wander wanders want wants war warm warmer " +
  "warmest warms warn warns wars was wases wash washes waste wastes watch watches water waters wave " +
  "waves way ways weak weaker weakest weaks wealth wealths weapon weapons wear wears weather weathers " +
  "web webs wedding weddings week weekend weekends weeklies weekly weeks weigh weighs welcome welcomes " +
  "welfare welfares well wells went wents wept wepts were weres west western westerns wests wet wets " +
  "wetter wettest what whatever whatevers whats wheat wheats wheel wheels when whenever whenevers whens " +
  "where whereas whereases wheres whether whethers which whiches whies while whiles whisper whispers " +
  "white whites who whole wholes whom whoms whos whose whoses why wide wider wides widest wife wild " +
  "wilder wildest wilds will wills win wind window windows winds wine wines wing wings winner winners " +
  "wins winter winters wipe wipes wire wires wisdom wisdoms wise wises wish wishes with withdraw " +
  "withdraws within withins without withouts withs witness witnesses wives wiveses woke wokes wolf " +
  "wolves wolveses woman womans women womens won wonder wonders wons wooden woodens word words wore " +
  "wores work worker workers works world worlds worried worrieds worries worry worse worses worship " +
  "worships worth worths would woulds wound wounds wrap wrapped wrapping wraps wrist wrists write " +
  "writes written writtens wrong wrongs wrote wrotes xylophone xylophones yard yards yeah yeahs year " +
  "years yell yellow yellows yells yes yeses yesterday yesterdays yet yets yield yields you young " +
  "younger youngest youngs your yours yourself yourselfs yourses yous youth youths zebra zebras zero " +
  "zeros zinc zincs zone zones zoo zoom zooms zoos";
  var SET = new Set(RAW.split(" "));
  window.WR.Dictionary = {
    size: SET.size,
    isWord: function (w) {
      return typeof w === "string" && SET.has(w.toLowerCase());
    },
    has: function (w) { return SET.has(w); }
  };
})();
