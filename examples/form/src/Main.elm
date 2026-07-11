module Main exposing (main)

{-| 第10章: フォームと状態設計。

ポイントは2つ。

  - 入力欄1つにつき「Modelのフィールド + 変更Msg」を1組用意する
  - エラーはModelに持たず、毎回計算する(導出状態)

-}

import Browser
import Html exposing (Html, button, div, form, h1, input, label, li, p, text, ul)
import Html.Attributes exposing (class, placeholder, type_, value)
import Html.Events exposing (onInput, onSubmit)



-- MODEL


type alias Model =
    { name : String
    , email : String
    , password : String
    , submitted : Bool
    }


init : Model
init =
    { name = ""
    , email = ""
    , password = ""
    , submitted = False
    }



-- UPDATE


type Msg
    = NameChanged String
    | EmailChanged String
    | PasswordChanged String
    | Submitted


update : Msg -> Model -> Model
update msg model =
    case msg of
        NameChanged newValue ->
            { model | name = newValue }

        EmailChanged newValue ->
            { model | email = newValue }

        PasswordChanged newValue ->
            { model | password = newValue }

        Submitted ->
            { model | submitted = True }


{-| 導出状態: エラー一覧はModelに保存せず、必要なたびに計算する。
「入力とエラー表示が食い違う」バグが構造的に起きない。
-}
errors : Model -> List String
errors model =
    List.concat
        [ if String.isEmpty (String.trim model.name) then
            [ "名前を入力してください" ]

          else
            []
        , if String.contains "@" model.email then
            []

          else
            [ "メールアドレスに @ が含まれていません" ]
        , if String.length model.password >= 8 then
            []

          else
            [ "パスワードは8文字以上にしてください" ]
        ]



-- VIEW


view : Model -> Html Msg
view model =
    let
        currentErrors =
            errors model
    in
    div [ class "app" ]
        [ h1 [] [ text "登録フォーム" ]
        , form [ onSubmit Submitted ]
            [ viewField "名前" "text" model.name NameChanged
            , viewField "メール" "email" model.email EmailChanged
            , viewField "パスワード" "password" model.password PasswordChanged
            , button [ class "btn btn--primary", type_ "submit" ] [ text "登録" ]
            ]
        , viewResult model.submitted currentErrors
        ]


viewField : String -> String -> String -> (String -> Msg) -> Html Msg
viewField labelText kind current toMsg =
    label [ class "field" ]
        [ text labelText
        , input
            [ type_ kind
            , value current
            , placeholder labelText
            , onInput toMsg
            ]
            []
        ]


viewResult : Bool -> List String -> Html Msg
viewResult submitted currentErrors =
    if not submitted then
        text ""

    else if List.isEmpty currentErrors then
        p [ class "ok" ] [ text "すべてOK! 送信できる状態です" ]

    else
        ul [ class "errors" ]
            (List.map (\message -> li [] [ text message ]) currentErrors)



-- MAIN


main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }
