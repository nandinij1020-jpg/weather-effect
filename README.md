# The Weather Effect

**Decoding seasonal consumer behaviour across India's major cities using data science**

DSV project by **Nandini Jadhav** (ENG24CT0043), B.Tech CST, Dayananda Sagar University, Bengaluru.

## Problem statement

In India there is no public, data-backed measure of how temperature, rainfall and seasons shape consumer demand across major cities with different climates, so businesses plan stock and promotions by guesswork.

## What this website does

An interactive analysis tool that lines up weekly **Google Trends** search interest with weekly **temperature** and **rainfall** (from Open-Meteo) and measures how strongly they move together.

- **Paired time series:** search interest drawn above the weather for the same weeks, with hover read-outs
- **Correlation:** Pearson r and Spearman ρ between a search term and a weather variable
- **Lag analysis:** correlation with weather shifted 0 to 4 weeks earlier, to see whether demand reacts at once or later
- **Seasonal comparison:** box plots for the four IMD seasons with one-way ANOVA (F and η²)
- **Weather Sensitivity Index:** 100 × the strongest |r| over temperature and rainfall at lags 0 to 4, ranked per city
- **City comparison:** the index for every term across all cities
- **Upload your own data:** load real Google Trends and Open-Meteo CSV files and every chart recalculates in the browser

> **Note:** the data shown when the site first opens is **synthetic example data**, generated with known weather effects to demonstrate and test the tool. It is not a real result. Load real CSV files under "Your data" to get real findings.

## Cities

| City | Search data region | Climate |
|---|---|---|
| Delhi | Delhi | Semi-arid; extreme summer and winter |
| Mumbai | Maharashtra | Tropical wet; heavy monsoon |
| Bengaluru | Karnataka | Mild plateau climate |
| Chennai | Tamil Nadu | Hot, humid coastal; October–December monsoon |
| Kolkata | West Bengal | Humid subtropical |
| Hyderabad | Telangana | Semi-arid |
| Ahmedabad | Gujarat | Hot semi-arid |

Each city is the main metro of its state, so state-level Google Trends data stands in for the city.

## Search terms

| Group | Terms |
|---|---|
| Summer | AC, cooler, ice cream, sunscreen |
| Monsoon | Umbrella, pakoda, Swiggy, fever |
| Winter | Jacket, geyser, soup |
| Control | Netflix, chai |

## Method

1. **Collect:** weekly Google Trends interest (0 to 100, relative) and daily maximum temperature and rainfall from Open-Meteo, over five years.
2. **Merge:** daily weather is grouped into each Trends week (average temperature, total rainfall); weeks are labelled with IMD seasons: winter (Jan–Feb), summer (Mar–May), monsoon (Jun–Sep), post-monsoon (Oct–Dec).
3. **Correlate:** Pearson `r = cov(x, y) / (σx σy)`; Spearman ρ is the same on ranks.
4. **Lag:** weather shifted 0 to 4 weeks earlier and the correlation recomputed.
5. **Compare seasons:** box plots and one-way ANOVA.
6. **Rank:** Weather Sensitivity Index = `100 × max |r|`. Control terms (Netflix, chai) should score low.

## Project structure

```
weather-effect/
├── index.html                          Page layout and content
├── style.css                           Styling (light and dark themes, phone layout)
├── app.js                              Data handling, statistics, charts and CSV upload
├── example_google_trends_format.csv    Example of the Google Trends file layout
├── example_open_meteo_format.csv       Example of the Open-Meteo file layout
└── README.md
```

No frameworks or libraries: plain HTML, CSS and JavaScript. Charts are drawn as SVG.

## Run it locally

- Double-click `index.html` to open it in a browser, or
- In VS Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

## Use real data

1. **Google Trends:** go to trends.google.com, set the region to the city's state and the time range to *Past 5 years*, add up to 5 terms, then click the download icon on *Interest over time*.
2. **Open-Meteo:** go to open-meteo.com → Historical Weather API, enter the city and the same dates, tick daily *Maximum Temperature* and *Precipitation Sum*, then *Download CSV*.
3. On the website, open **Your data**, choose the files, enter the city name and click **Analyse my data**.

The two example CSV files contain random numbers. They only show the file layout and are useful for testing the upload.

## References

1. E. Bogdanovich et al., "Societal attention to heat waves can indicate public health impacts," *Weather, Climate, and Society*, vol. 15, no. 3, 2023.
2. H. Liu, J. Wang, R. Zhang and O. Liu, "Does the weather still affect me when I shop at home? The impact of weather on online shopping behavior," *Journal of Theoretical and Applied Electronic Commerce Research*, vol. 19, no. 3, pp. 2289–2311, 2024.
3. X. Chang, "Analysis of influencing factors of food delivery time: Based on big data from the Zomato platform," *Proc. ICEMCI 2025*, Atlantis Press, pp. 878–889, 2025.
4. B. Ghosh, N. Singh and S. Kuruganti, "Nowcasting state-level economic activity in India with night-time light and Google Trends," *RBI Bulletin*, Reserve Bank of India, 2026.

Data sources: Google Trends (trends.google.com); Open-Meteo Historical Weather API (open-meteo.com).

## Limitations

- Google Trends gives relative interest, not actual sales.
- Correlation does not prove cause; festivals and sale seasons overlap some weather seasons.
- Open-Meteo values are reanalysis estimates, not single weather-station readings.
- Search data represents internet users only.
