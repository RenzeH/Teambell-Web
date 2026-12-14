<p align="center"><img src="assets/teambell.png" width="80" alt="Teambell"></p>

<h1 align="center">Teambell</h1>

<p align="center">Les appels de votre site, pour toute l’entreprise.</p>

<p align="center"><a href="https://juyue.tw/fr/products/call">Page produit</a> · <a href="https://juyue.tw/fr/contact">Contact</a></p>

[English](README.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · **Français**

<img src="assets/teambell-hero.jpg" alt="Un appel Teambell sur un Mac, à côté d’un iPhone">

En un clic, un visiteur parle à votre entreprise depuis son navigateur. Rien à composer, rien à installer. Votre équipe répond sur Mac ou iPhone.

Ce dépôt contient le code exécuté dans le navigateur de vos visiteurs, publié pour que vous puissiez voir exactement ce qu’il fait. Le serveur, les applications et la console n’en font pas partie.

## Démarrage

Ajoutez une ligne à votre page, avec votre propre clé de site :

```html
<script src="https://call.juyue.tw/widget.js" data-site-key="pk_votre_cle_de_site" async></script>
```

Chargez le script depuis l’adresse ci-dessus ; il n’y a rien à héberger. Les inscriptions à Teambell ne sont pas encore ouvertes : les clés de site seront disponibles à la sortie des applications.

### Options

| Attribut | Obligatoire | Description |
|---|---|---|
| `data-site-key` | Oui | Votre clé de site |
| `data-label` | Non | Texte du bouton d’appel |

## Le déroulement d’un appel

1. La page charge les réglages de style du bouton et l’affiche. La fenêtre d’appel n’est pas chargée et le micro n’est pas demandé.
2. Le visiteur clique et la fenêtre d’appel s’ouvre.
3. Il indique son nom et son numéro, puis lance l’appel.
4. Vos Mac et iPhone sonnent. Si personne ne répond, il peut laisser un message.

## Confidentialité et sécurité

- Le son passe par un relais : aucun des deux côtés ne voit l’adresse IP de l’autre.
- Si les appels sont enregistrés, le visiteur en est informé avant de commencer.
- Les clés de site sont publiques par nature. Le navigateur n’ouvre la fenêtre d’appel que sur les sites que vous avez déclarés.
- La connexion, les droits et les limites sont contrôlés par le serveur. Les vérifications de ce code ne servent qu’à aider la saisie.

Vous avez trouvé une faille ? Consultez [SECURITY.md](SECURITY.md).

## Fichiers

| Fichier | Rôle |
|---|---|
| [`widget.js`](public/widget.js) | Bouton d’appel et ouverture de la fenêtre |
| [`embed.js`](public/embed.js) | Fenêtre d’appel : coordonnées, appels et messages |
| [`embed.css`](public/embed.css) | Styles de la fenêtre d’appel |
| [`recorder-worklet.js`](public/recorder-worklet.js) | Enregistrement des messages vocaux |

## Licence

Code source disponible sous [Business Source License 1.1](LICENSE). En résumé :

- **Vous pouvez** le lire, l’étudier, le modifier, le tester et l’utiliser avec Teambell sur les sites de votre entreprise.
- **Vous ne pouvez pas** l’utiliser pour un autre service d’appel, le vendre ou l’intégrer à un produit fourni à des tiers.
- Chaque version passe sous licence MIT quatre ans après sa publication.

Seul le fichier LICENSE fait foi. Pour une licence commerciale, écrivez à [services@juyue.tw](mailto:services@juyue.tw). Le nom et le logo Teambell appartiennent à JUYUE, LLC et ne sont pas couverts par la licence.

© 2026 JUYUE, LLC
