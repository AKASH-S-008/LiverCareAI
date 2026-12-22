"""
disease_info.py - Educational liver disease library for LIVERCARE AI

IMPORTANT MEDICAL NOTE:
This information is strictly educational. The Decision Tree model trained on
the Indian Liver Patient Dataset (ILPD) only performs binary classification
(liver-patient record vs non-liver-patient record). It cannot identify any
specific disease listed below.
"""


# Return a list of dictionaries describing seven major liver conditions
def get_disease_information():
    diseases = [
        {
            "id": "masld",
            "name": "Fatty Liver Disease (MASLD)",
            "category": "Metabolic",
            "summary": (
                "Metabolic dysfunction-associated steatotic liver disease (MASLD), "
                "formerly called NAFLD, occurs when excess fat builds up inside "
                "liver cells without heavy alcohol use."
            ),
            "causes": [
                "Overweight or obesity",
                "Insulin resistance and type 2 diabetes",
                "High triglycerides or cholesterol",
                "Sedentary lifestyle and diets high in refined sugars",
            ],
            "symptoms": [
                "Often has no symptoms in early stages",
                "Persistent fatigue or mild weakness",
                "Dull discomfort in the upper right abdomen",
                "Elevated liver enzymes found on routine blood tests",
            ],
            "treatment": (
                "Gradual weight management, balanced nutrition, regular physical "
                "activity, and managing blood sugar, blood pressure, and lipids "
                "under a physician's guidance."
            ),
            "curable_or_reversible": (
                "Often reversible in early stages (simple fat buildup and mild "
                "inflammation) when metabolic health improves steadily. Advanced "
                "scarring is harder to reverse."
            ),
            "when_to_seek_help": (
                "Consult a doctor if routine blood work shows elevated SGPT/SGOT, "
                "or if you experience persistent fatigue, abdominal swelling, or "
                "yellowing of the eyes."
            ),
        },
        {
            "id": "hepatitis-a",
            "name": "Hepatitis A",
            "category": "Viral",
            "summary": (
                "An acute (short-term) viral liver infection caused by the "
                "hepatitis A virus (HAV), typically spread through contaminated "
                "food or water."
            ),
            "causes": [
                "Eating food or drinking water contaminated with HAV",
                "Poor sanitation or hand hygiene",
                "Close personal contact with an infected person",
            ],
            "symptoms": [
                "Sudden fatigue and fever",
                "Nausea, vomiting, and loss of appetite",
                "Dark urine and pale-colored stools",
                "Jaundice (yellowing of skin or eyes)",
            ],
            "treatment": (
                "There is no specific antiviral cure required for most cases. Care "
                "focuses on rest, hydration, balanced nutrition, and avoiding "
                "alcohol or unnecessary liver-taxing medications."
            ),
            "curable_or_reversible": (
                "Yes. Most people recover completely within a few weeks to months "
                "and develop lifelong immunity. Vaccination prevents infection."
            ),
            "when_to_seek_help": (
                "Seek prompt medical care for severe vomiting, dehydration, "
                "confusion, persistent jaundice, or high fever."
            ),
        },
        {
            "id": "hepatitis-b",
            "name": "Hepatitis B",
            "category": "Viral",
            "summary": (
                "A viral infection caused by the hepatitis B virus (HBV) that can "
                "be short-term (acute) or long-term (chronic) and gradually injure "
                "the liver if unmonitored."
            ),
            "causes": [
                "Contact with infected blood or certain body fluids",
                "Transmission from mother to newborn during childbirth",
                "Unsterile needles or medical instruments",
                "Unprotected sexual contact with an infected person",
            ],
            "symptoms": [
                "Many chronic cases have no symptoms for years",
                "Fatigue, mild fever, and joint pain",
                "Abdominal discomfort and nausea",
                "Jaundice and dark urine in acute flare-ups",
            ],
            "treatment": (
                "Acute cases usually need supportive care. Chronic hepatitis B is "
                "monitored regularly with blood tests and imaging, and doctors may "
                "prescribe antiviral medications to suppress the virus."
            ),
            "curable_or_reversible": (
                "Most healthy adults clear acute HBV naturally. Chronic HBV is "
                "generally controllable with ongoing medical care rather than fully "
                "cured. Vaccination is highly effective at prevention."
            ),
            "when_to_seek_help": (
                "Speak with a healthcare provider for screening if you have risk "
                "factors, or immediately if you develop jaundice, swelling, or "
                "unexplained weight loss."
            ),
        },
        {
            "id": "hepatitis-c",
            "name": "Hepatitis C",
            "category": "Viral",
            "summary": (
                "A blood-borne viral infection caused by the hepatitis C virus "
                "(HCV). Without treatment, it frequently becomes chronic and can "
                "lead to scarring over time."
            ),
            "causes": [
                "Direct blood-to-blood contact with infected blood",
                "Sharing needles or unsterile equipment",
                "Blood transfusions prior to modern screening standards",
                "Unsterile tattooing or piercing tools",
            ],
            "symptoms": [
                "Often silent for many years",
                "Chronic tiredness and poor appetite",
                "Easy bruising or mild right-sided discomfort",
                "Jaundice in advanced stages",
            ],
            "treatment": (
                "Modern direct-acting antiviral (DAA) oral medications prescribed "
                "by a specialist typically run for 8 to 12 weeks and clear the "
                "virus from the bloodstream."
            ),
            "curable_or_reversible": (
                "Yes. Over 95% of chronic hepatitis C infections are curable with "
                "prescription DAA therapy. Early treatment helps prevent scarring."
            ),
            "when_to_seek_help": (
                "Ask a doctor about one-time screening blood tests, especially if "
                "you have past exposure risks or persistently abnormal liver enzymes."
            ),
        },
        {
            "id": "cirrhosis",
            "name": "Liver Cirrhosis",
            "category": "Chronic Scarring",
            "summary": (
                "Cirrhosis is advanced, late-stage scarring of the liver caused by "
                "many forms of long-term liver damage, including chronic hepatitis, "
                "heavy alcohol use, and fatty liver disease."
            ),
            "causes": [
                "Long-term heavy alcohol consumption",
                "Chronic hepatitis B or C",
                "Advanced fatty liver disease (MASH/MASLD)",
                "Autoimmune, genetic, or bile-duct disorders",
            ],
            "symptoms": [
                "Severe fatigue and muscle weakness",
                "Fluid buildup in the abdomen (ascites) or legs",
                "Yellowing of skin and eyes (jaundice)",
                "Easy bruising, itchy skin, or mental confusion",
            ],
            "treatment": (
                "Focuses on treating the underlying cause, preventing further "
                "scarring, managing complications, strict alcohol avoidance, and "
                "regular specialist surveillance."
            ),
            "curable_or_reversible": (
                "Established cirrhosis is generally not fully reversible, though "
                "stopping the underlying injury can slow or halt progression and "
                "sometimes partially improve early scarring."
            ),
            "when_to_seek_help": (
                "Seek urgent medical attention for vomiting blood, dark tarry "
                "stools, sudden confusion, fever, or rapid abdominal swelling."
            ),
        },
        {
            "id": "alcohol-associated",
            "name": "Alcohol-Associated Liver Disease",
            "category": "Lifestyle & Toxic",
            "summary": (
                "A spectrum of liver injury caused by heavy or prolonged alcohol "
                "intake, ranging from fat accumulation to inflammation (alcoholic "
                "hepatitis) and scarring (cirrhosis)."
            ),
            "causes": [
                "Regular excessive alcohol consumption over months or years",
                "Binge drinking patterns",
                "Combined risk factors such as viral hepatitis or obesity",
            ],
            "symptoms": [
                "Early fatty liver stage may cause zero symptoms",
                "Fatigue, nausea, and upper right abdominal tenderness",
                "Jaundice, fever, and loss of appetite in inflamed stages",
                "Abdominal swelling or bleeding in advanced stages",
            ],
            "treatment": (
                "Complete cessation of alcohol is the cornerstone of care, paired "
                "with medical support for withdrawal safety, nutritional recovery, "
                "and ongoing hepatology follow-up."
            ),
            "curable_or_reversible": (
                "Early alcohol-related fatty liver often reverses completely after "
                "stopping alcohol. Severe alcoholic hepatitis and cirrhosis carry "
                "lasting damage and require specialist care."
            ),
            "when_to_seek_help": (
                "Consult a physician right away if you have jaundice, swelling, "
                "persistent vomiting, or want safe medical support to reduce or "
                "stop alcohol use."
            ),
        },
        {
            "id": "autoimmune-hepatitis",
            "name": "Autoimmune Hepatitis",
            "category": "Autoimmune",
            "summary": (
                "A rare chronic condition in which the body's own immune system "
                "mistakenly attacks healthy liver cells, causing ongoing "
                "inflammation."
            ),
            "causes": [
                "Exact trigger is unknown",
                "Combination of genetic predisposition and immune regulation",
                "Sometimes linked with other autoimmune conditions",
            ],
            "symptoms": [
                "Fatigue and general malaise",
                "Aching joints and mild skin rashes",
                "Upper abdominal discomfort and nausea",
                "Dark urine or yellowing of the eyes",
            ],
            "treatment": (
                "Managed by a liver specialist using medications that calm the "
                "overactive immune system, along with regular blood tests to track "
                "liver enzymes and inflammation."
            ),
            "curable_or_reversible": (
                "Not usually cured permanently, but most patients achieve long-term "
                "remission and prevent further liver damage with consistent "
                "treatment and follow-up."
            ),
            "when_to_seek_help": (
                "See a doctor if you experience unexplained fatigue, joint aches, "
                "jaundice, or persistently elevated liver enzyme results."
            ),
        },
    ]

    return diseases
